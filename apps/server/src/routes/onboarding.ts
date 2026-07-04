import { Hono } from "hono";
import { eq, isNull } from "drizzle-orm";
import { ulid } from "ulid";
import {
  OnboardingAnswersSchema,
  ApplyPlanSchema,
  suggestTargets,
  ageFromBirthDate,
  generateProgramVariants,
  generateProgram,
  generateDailyRoutine,
} from "@fitness-os/shared";
import type { Exercise } from "@fitness-os/shared";
import { createDb, type Db } from "../lib/db";
import { requireAuth, type AuthedVariables } from "../lib/require-auth";
import type { Bindings } from "../index";
import {
  profiles,
  onboardingAnswers as onboardingAnswersTable,
  equipmentInventory,
  workoutPrograms,
  programDays,
  programDayExercises,
  routineItems,
  exercises as exercisesTable,
} from "../db/schema";

const app = new Hono<{ Bindings: Bindings; Variables: AuthedVariables }>();

app.use("*", requireAuth);

async function loadExercisePool(db: Db): Promise<Exercise[]> {
  const rows = await db.select().from(exercisesTable).where(isNull(exercisesTable.createdByUserId));
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    category: r.category,
    movementPattern: r.movementPattern as Exercise["movementPattern"],
    equipmentRequired: r.equipmentRequired as Exercise["equipmentRequired"],
    isCompound: r.isCompound,
    difficultyLevel: r.difficultyLevel,
    contraindications: r.contraindications as Exercise["contraindications"],
    instructions: r.instructions,
    demoMediaUrl: r.demoMediaUrl,
  }));
}

/** Preview: compute targets + a few program variants without persisting anything. */
app.post("/plan", async (c) => {
  const parsed = OnboardingAnswersSchema.safeParse(await c.req.json());
  if (!parsed.success) {
    return c.json({ error: "invalid_input", issues: parsed.error.issues }, 400);
  }
  const answers = parsed.data;
  const db = createDb(c.env.DB);
  const pool = await loadExercisePool(db);

  const targets = suggestTargets({
    sex: answers.sex,
    weightKg: answers.weightKg,
    heightCm: answers.heightCm,
    age: ageFromBirthDate(answers.birthDate),
    activityLevel: answers.activityLevel,
    goal: answers.goal,
  });
  const variants = generateProgramVariants(answers, pool);

  return c.json({ targets, variants });
});

/** Commit: persist the chosen variant as the user's active program + seed the daily routine. */
app.post("/apply", async (c) => {
  const body = await c.req.json();
  const parsedAnswers = OnboardingAnswersSchema.safeParse(body?.answers);
  const parsedChoice = ApplyPlanSchema.safeParse({ daysPerWeek: body?.daysPerWeek });
  if (!parsedAnswers.success || !parsedChoice.success) {
    return c.json({ error: "invalid_input" }, 400);
  }
  const answers = parsedAnswers.data;
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const pool = await loadExercisePool(db);
  const program = generateProgram(answers, pool, parsedChoice.data.daysPerWeek);
  const now = new Date();

  const profileValues = {
    sex: answers.sex,
    birthDate: answers.birthDate,
    heightCm: answers.heightCm,
    unitsWeight: answers.unitsWeight,
    unitsLength: answers.unitsLength,
    timezone: answers.timezone,
    trainingLocation: answers.trainingLocation,
    sleepGoalMin: answers.sleepGoalMin,
    waterGoalMl: answers.waterGoalMl,
    activityLevel: answers.activityLevel,
    dietaryPreference: answers.dietaryPreference,
    dietaryRestrictions: answers.dietaryRestrictions,
    injuryFlags: answers.injuryFlags,
    onboardingCompletedAt: now,
    updatedAt: now,
  };
  await db
    .insert(profiles)
    .values({ userId, ...profileValues, createdAt: now })
    .onConflictDoUpdate({ target: profiles.userId, set: profileValues });

  const onboardingValues = {
    rawAnswers: answers,
    goal: answers.goal,
    experienceLevel: answers.experienceLevel,
    frequencyDaysPerWeek: parsedChoice.data.daysPerWeek,
    sessionDurationMin: answers.sessionDurationMin,
    restDayPreference: answers.restDayPreference,
    supplements: answers.supplements,
    completedAt: now,
  };
  await db
    .insert(onboardingAnswersTable)
    .values({ id: ulid(), userId, ...onboardingValues })
    .onConflictDoUpdate({ target: onboardingAnswersTable.userId, set: onboardingValues });

  await db.delete(equipmentInventory).where(eq(equipmentInventory.userId, userId));
  const equipmentRows = [
    ...answers.gymEquipment.map((key) => ({ context: "gym" as const, key })),
    ...answers.homeEquipment.map((key) => ({ context: "home" as const, key })),
  ];
  if (equipmentRows.length > 0) {
    await db.insert(equipmentInventory).values(
      equipmentRows.map((e) => ({
        id: ulid(),
        userId,
        context: e.context,
        equipmentKey: e.key,
        enabled: true,
        updatedAt: now,
      })),
    );
  }

  // Deactivate any previously active program (handles re-onboarding).
  await db
    .update(workoutPrograms)
    .set({ isActive: false, updatedAt: now })
    .where(eq(workoutPrograms.userId, userId));

  const programId = ulid();
  await db.insert(workoutPrograms).values({
    id: programId,
    userId,
    name: program.name,
    goal: answers.goal,
    splitType: program.splitType,
    daysPerWeek: program.daysPerWeek,
    experienceLevel: answers.experienceLevel,
    trainingLocation: answers.trainingLocation,
    isActive: true,
    source: "generated",
    createdAt: now,
    updatedAt: now,
  });

  for (const day of program.days) {
    const dayId = ulid();
    await db.insert(programDays).values({
      id: dayId,
      programId,
      name: day.name,
      dayOrder: day.order,
      weekdayHint: day.weekdayHint,
    });
    if (day.exercises.length > 0) {
      await db.insert(programDayExercises).values(
        day.exercises.map((ex) => ({
          id: ulid(),
          programDayId: dayId,
          exerciseId: ex.exerciseId,
          orderIndex: ex.orderIndex,
          targetSets: ex.targetSets,
          targetRepLow: ex.targetRepLow,
          targetRepHigh: ex.targetRepHigh,
          targetRestSec: ex.targetRestSec,
          targetWeightKg: ex.targetWeightKg,
          isFallback: ex.isFallback,
        })),
      );
    }
  }

  await db.delete(routineItems).where(eq(routineItems.userId, userId));
  const routine = generateDailyRoutine(answers);
  await db.insert(routineItems).values(
    routine.map((item) => ({
      id: ulid(),
      userId,
      time: item.time,
      title: item.title,
      type: item.type,
      emoji: item.emoji,
      orderIndex: item.orderIndex,
      isActive: item.isActive,
      source: "onboarding" as const,
      createdAt: now,
    })),
  );

  return c.json({ programId, program });
});

export default app;
