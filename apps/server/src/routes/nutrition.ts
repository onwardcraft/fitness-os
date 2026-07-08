import { Hono } from "hono";
import { and, desc, eq, isNull, or } from "drizzle-orm";
import { ulid } from "ulid";
import { ageFromBirthDate, suggestTargets, MealEntrySchema, WaterLogSchema, type ActivityLevel, type Goal, type Sex } from "@fitness-os/shared";
import { createDb } from "../lib/db";
import { requireAuth, type AuthedVariables } from "../lib/require-auth";
import { todayForUser } from "../lib/user-timezone";
import type { Bindings } from "../index";
import { foods, meals, mealEntries, waterLogs, profiles, onboardingAnswers, weightLogs } from "../db/schema";

const app = new Hono<{ Bindings: Bindings; Variables: AuthedVariables }>();

app.use("*", requireAuth);

// ---------- foods ----------

app.get("/foods", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const search = c.req.query("search")?.toLowerCase();

  const [profile, rows] = await Promise.all([
    db.select().from(profiles).where(eq(profiles.userId, userId)).limit(1).then((r) => r[0]),
    db.select().from(foods).where(or(isNull(foods.createdByUserId), eq(foods.createdByUserId, userId))),
  ]);

  const restrictions = new Set((profile?.dietaryRestrictions as string[]) ?? []);
  const restrictionField: Record<string, keyof typeof rows[number]> = {
    gluten: "containsGluten",
    dairy: "containsDairy",
    nuts: "containsNuts",
    shellfish: "containsShellfish",
    eggs: "containsEggs",
    soy: "containsSoy",
  };

  const filtered = rows
    .filter((f) => !search || f.name.toLowerCase().includes(search))
    .filter((f) => {
      if (profile?.dietaryPreference === "vegan" && !f.isVegan) return false;
      if (profile?.dietaryPreference === "vegetarian" && !f.isVegetarian) return false;
      return true;
    })
    .map((f) => ({
      ...f,
      violatesRestriction: [...restrictions].some((r) => (f as any)[restrictionField[r]]),
    }));

  return c.json({ foods: filtered });
});

app.post("/foods", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const body = await c.req.json();
  const id = ulid();
  await db.insert(foods).values({
    id,
    name: body.name,
    brand: body.brand ?? null,
    servingSize: body.servingSize,
    servingUnit: body.servingUnit,
    calories: body.calories,
    proteinG: body.proteinG,
    carbsG: body.carbsG,
    fatG: body.fatG,
    isVegetarian: !!body.isVegetarian,
    isVegan: !!body.isVegan,
    containsGluten: !!body.containsGluten,
    containsDairy: !!body.containsDairy,
    containsNuts: !!body.containsNuts,
    containsShellfish: !!body.containsShellfish,
    containsEggs: !!body.containsEggs,
    containsSoy: !!body.containsSoy,
    createdByUserId: userId,
  });
  const [food] = await db.select().from(foods).where(eq(foods.id, id)).limit(1);
  return c.json({ food });
});

app.get("/foods/:id", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  // Same filter /foods (list) applies — the seed catalog is shared, but a
  // custom food someone else created shouldn't be fetchable by ID.
  const [food] = await db
    .select()
    .from(foods)
    .where(and(eq(foods.id, c.req.param("id")), or(isNull(foods.createdByUserId), eq(foods.createdByUserId, userId))))
    .limit(1);
  if (!food) return c.json({ error: "not_found" }, 404);
  return c.json({ food });
});

// ---------- meals / entries ----------

app.post("/meals/entries", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const parsed = MealEntrySchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: "invalid_input", issues: parsed.error.issues }, 400);
  const { logDate, mealType, foodId, quantity } = parsed.data;

  const [food] = await db.select().from(foods).where(eq(foods.id, foodId)).limit(1);
  if (!food) return c.json({ error: "food_not_found" }, 404);

  let [meal] = await db
    .select()
    .from(meals)
    .where(and(eq(meals.userId, userId), eq(meals.logDate, logDate), eq(meals.mealType, mealType)))
    .limit(1);
  if (!meal) {
    const mealId = ulid();
    await db.insert(meals).values({ id: mealId, userId, logDate, mealType });
    [meal] = await db.select().from(meals).where(eq(meals.id, mealId)).limit(1);
  }

  const entryId = ulid();
  await db.insert(mealEntries).values({
    id: entryId,
    mealId: meal.id,
    foodId,
    quantity,
    calories: food.calories * quantity,
    proteinG: food.proteinG * quantity,
    carbsG: food.carbsG * quantity,
    fatG: food.fatG * quantity,
  });
  const [entry] = await db.select().from(mealEntries).where(eq(mealEntries.id, entryId)).limit(1);
  return c.json({ entry, mealId: meal.id });
});

app.delete("/meals/entries/:id", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const entryId = c.req.param("id");
  // mealEntries has no userId of its own — ownership is derived by joining
  // up to the parent meal, which does.
  const [owned] = await db
    .select({ id: mealEntries.id })
    .from(mealEntries)
    .innerJoin(meals, eq(meals.id, mealEntries.mealId))
    .where(and(eq(mealEntries.id, entryId), eq(meals.userId, userId)))
    .limit(1);
  if (!owned) return c.json({ error: "not_found" }, 404);
  await db.delete(mealEntries).where(eq(mealEntries.id, entryId));
  return c.json({ ok: true });
});

async function computeTargetsForUser(db: ReturnType<typeof createDb>, userId: string) {
  const [profile] = await db.select().from(profiles).where(eq(profiles.userId, userId)).limit(1);
  const [answers] = await db.select().from(onboardingAnswers).where(eq(onboardingAnswers.userId, userId)).limit(1);
  if (!profile?.sex || !profile.birthDate || !profile.heightCm || !profile.activityLevel || !answers) return null;

  // Prefer the most recently logged bodyweight over the onboarding-time
  // snapshot so targets track the user as they lose/gain weight, instead of
  // freezing forever at whatever they weighed on day one.
  const [latestWeight] = await db.select().from(weightLogs).where(eq(weightLogs.userId, userId)).orderBy(desc(weightLogs.logDate)).limit(1);
  const raw = answers.rawAnswers as { weightKg?: number };
  const weightKg = latestWeight?.weightKg ?? raw?.weightKg ?? 70;

  return suggestTargets({
    sex: profile.sex as Sex,
    weightKg,
    heightCm: profile.heightCm,
    age: ageFromBirthDate(profile.birthDate),
    activityLevel: profile.activityLevel as ActivityLevel,
    goal: answers.goal as Goal,
  });
}

app.get("/day", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const logDate = c.req.query("date") ?? (await todayForUser(db, userId));

  const targets = await computeTargetsForUser(db, userId);
  const dayMeals = await db.select().from(meals).where(and(eq(meals.userId, userId), eq(meals.logDate, logDate)));

  const mealsWithEntries = await Promise.all(
    dayMeals.map(async (meal) => {
      const entries = await db
        .select({
          id: mealEntries.id,
          foodId: mealEntries.foodId,
          foodName: foods.name,
          quantity: mealEntries.quantity,
          calories: mealEntries.calories,
          proteinG: mealEntries.proteinG,
          carbsG: mealEntries.carbsG,
          fatG: mealEntries.fatG,
        })
        .from(mealEntries)
        .innerJoin(foods, eq(foods.id, mealEntries.foodId))
        .where(eq(mealEntries.mealId, meal.id));
      return { ...meal, entries };
    }),
  );

  const consumed = mealsWithEntries.reduce(
    (acc, meal) => {
      meal.entries.forEach((e) => {
        acc.calories += e.calories;
        acc.proteinG += e.proteinG;
        acc.carbsG += e.carbsG;
        acc.fatG += e.fatG;
      });
      return acc;
    },
    { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 },
  );

  return c.json({ logDate, targets, consumed, meals: mealsWithEntries });
});

// ---------- water ----------

app.post("/water", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const parsed = WaterLogSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: "invalid_input", issues: parsed.error.issues }, 400);
  const logDate: string = parsed.data.logDate ?? (await todayForUser(db, userId));
  await db.insert(waterLogs).values({
    id: ulid(),
    userId,
    logDate,
    amountMl: parsed.data.amountMl,
    loggedAt: new Date(),
  });
  const rows = await db.select().from(waterLogs).where(and(eq(waterLogs.userId, userId), eq(waterLogs.logDate, logDate)));
  return c.json({ totalMl: rows.reduce((sum, r) => sum + r.amountMl, 0), logs: rows });
});

app.get("/water", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const logDate = c.req.query("date") ?? (await todayForUser(db, userId));
  const rows = await db
    .select()
    .from(waterLogs)
    .where(and(eq(waterLogs.userId, userId), eq(waterLogs.logDate, logDate)))
    .orderBy(desc(waterLogs.loggedAt));
  return c.json({ totalMl: rows.reduce((sum, r) => sum + r.amountMl, 0), logs: rows });
});

export default app;
