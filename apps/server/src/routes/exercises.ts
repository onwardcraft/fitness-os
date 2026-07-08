import { Hono } from "hono";
import { and, eq, isNull, or } from "drizzle-orm";
import { createDb } from "../lib/db";
import { requireAuth, type AuthedVariables } from "../lib/require-auth";
import type { Bindings } from "../index";
import { exercises as exercisesTable, equipmentInventory, profiles, overloadState } from "../db/schema";

const app = new Hono<{ Bindings: Bindings; Variables: AuthedVariables }>();

app.use("*", requireAuth);

async function userEquipment(db: ReturnType<typeof createDb>, userId: string): Promise<Set<string>> {
  const rows = await db
    .select()
    .from(equipmentInventory)
    .where(eq(equipmentInventory.userId, userId));
  const set = new Set<string>(["bodyweight"]);
  rows.filter((r) => r.enabled).forEach((r) => set.add(r.equipmentKey));
  return set;
}

function matchesEquipment(required: string[], available: Set<string>): boolean {
  return required.every((e) => available.has(e));
}

app.get("/", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const category = c.req.query("category");
  const search = c.req.query("search")?.toLowerCase();

  const [rows, equipment, [profile]] = await Promise.all([
    db
      .select()
      .from(exercisesTable)
      .where(or(isNull(exercisesTable.createdByUserId), eq(exercisesTable.createdByUserId, userId))),
    userEquipment(db, userId),
    db.select().from(profiles).where(eq(profiles.userId, userId)).limit(1),
  ]);

  const injuryFlags = new Set((profile?.injuryFlags as string[]) ?? []);

  const filtered = rows
    .filter((r) => !category || r.category === category)
    .filter((r) => !search || r.name.toLowerCase().includes(search))
    .map((r) => ({
      id: r.id,
      name: r.name,
      category: r.category,
      movementPattern: r.movementPattern,
      equipmentRequired: r.equipmentRequired,
      isCompound: r.isCompound,
      difficultyLevel: r.difficultyLevel,
      matchesEquipment: matchesEquipment(r.equipmentRequired as string[], equipment),
      matchesInjury: (r.contraindications as string[]).every((f) => !injuryFlags.has(f)),
    }));

  return c.json({ exercises: filtered });
});

app.get("/:id", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  // Same filter the list endpoint applies — the seed catalog is shared, but a
  // custom exercise someone else created shouldn't be fetchable by ID.
  const [row] = await db
    .select()
    .from(exercisesTable)
    .where(and(eq(exercisesTable.id, c.req.param("id")), or(isNull(exercisesTable.createdByUserId), eq(exercisesTable.createdByUserId, userId))))
    .limit(1);
  if (!row) return c.json({ error: "not_found" }, 404);
  return c.json({ exercise: row });
});

app.get("/:id/overload", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const [state] = await db
    .select()
    .from(overloadState)
    .where(and(eq(overloadState.userId, userId), eq(overloadState.exerciseId, c.req.param("id"))))
    .limit(1);
  return c.json({ overload: state ?? null });
});

app.get("/:id/alternatives", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const [current] = await db.select().from(exercisesTable).where(eq(exercisesTable.id, c.req.param("id"))).limit(1);
  if (!current) return c.json({ error: "not_found" }, 404);

  const [rows, equipment, [profile]] = await Promise.all([
    db
      .select()
      .from(exercisesTable)
      .where(or(isNull(exercisesTable.createdByUserId), eq(exercisesTable.createdByUserId, userId))),
    userEquipment(db, userId),
    db.select().from(profiles).where(eq(profiles.userId, userId)).limit(1),
  ]);
  const injuryFlags = new Set((profile?.injuryFlags as string[]) ?? []);

  const alternatives = rows
    .filter((r) => r.id !== current.id && r.category === current.category)
    .map((r) => ({
      id: r.id,
      name: r.name,
      category: r.category,
      movementPattern: r.movementPattern,
      isCompound: r.isCompound,
      sameMovementPattern: r.movementPattern === current.movementPattern,
      matchesEquipment: matchesEquipment(r.equipmentRequired as string[], equipment),
      matchesInjury: (r.contraindications as string[]).every((f) => !injuryFlags.has(f)),
    }))
    .sort((a, b) => Number(b.matchesEquipment) - Number(a.matchesEquipment));

  return c.json({ current: { id: current.id, name: current.name }, alternatives });
});

export default app;
