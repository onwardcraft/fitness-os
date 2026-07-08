import { Hono } from "hono";
import { and, eq, gte, inArray, lte } from "drizzle-orm";
import { ulid } from "ulid";
import { requireAuth, type AuthedVariables } from "../../lib/require-auth";
import { createDb, type Db } from "../../lib/db";
import type { Bindings } from "../../index";
import { squads, squadMembers, squadGoals, workoutSessions, dailyScores, nudges, user } from "../../db/schema";

const app = new Hono<{ Bindings: Bindings; Variables: AuthedVariables }>();

app.use("*", requireAuth);

function generateInviteCode(): string {
  return Math.random().toString(36).slice(2, 8);
}

async function loadSquadDetail(db: Db, squadId: string) {
  const [squad] = await db.select().from(squads).where(eq(squads.id, squadId)).limit(1);
  if (!squad) return null;

  const memberRows = await db.select().from(squadMembers).where(eq(squadMembers.squadId, squadId));
  const memberIds = memberRows.map((m) => m.userId);
  const users = memberIds.length > 0 ? await db.select().from(user).where(inArray(user.id, memberIds)) : [];
  const nameById = new Map(users.map((u) => [u.id, u.name]));

  const [goal] = await db.select().from(squadGoals).where(eq(squadGoals.squadId, squadId)).limit(1);

  let members = memberRows.map((m) => ({ userId: m.userId, name: nameById.get(m.userId) ?? "Unknown", role: m.role, contribution: 0 }));

  if (goal && memberIds.length > 0) {
    if (goal.metricType === "workouts") {
      const sessions = await db
        .select()
        .from(workoutSessions)
        .where(
          and(
            inArray(workoutSessions.userId, memberIds),
            eq(workoutSessions.status, "completed"),
          ),
        );
      const inPeriod = sessions.filter((s) => {
        const d = s.completedAt?.toISOString().slice(0, 10);
        return d && d >= goal.periodStart && d <= goal.periodEnd;
      });
      const counts = new Map<string, number>();
      inPeriod.forEach((s) => counts.set(s.userId, (counts.get(s.userId) ?? 0) + 1));
      members = members.map((m) => ({ ...m, contribution: counts.get(m.userId) ?? 0 }));
    } else if (goal.metricType === "peak_days") {
      const scores = await db
        .select()
        .from(dailyScores)
        .where(
          and(
            inArray(dailyScores.userId, memberIds),
            gte(dailyScores.logDate, goal.periodStart),
            lte(dailyScores.logDate, goal.periodEnd),
            eq(dailyScores.isPeakDay, true),
          ),
        );
      const counts = new Map<string, number>();
      scores.forEach((s) => counts.set(s.userId, (counts.get(s.userId) ?? 0) + 1));
      members = members.map((m) => ({ ...m, contribution: counts.get(m.userId) ?? 0 }));
    }
  }

  const totalContribution = members.reduce((sum, m) => sum + m.contribution, 0);

  return { ...squad, members, goal: goal ? { ...goal, totalContribution } : null };
}

app.get("/", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const memberships = await db.select().from(squadMembers).where(eq(squadMembers.userId, userId));
  const squadIds = memberships.map((m) => m.squadId);
  const rows = squadIds.length > 0 ? await db.select().from(squads).where(inArray(squads.id, squadIds)) : [];
  return c.json({ squads: rows });
});

app.post("/", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const { name } = await c.req.json();
  const id = ulid();
  const now = new Date();
  await db.insert(squads).values({ id, name, ownerUserId: userId, inviteCode: generateInviteCode(), createdAt: now });
  await db.insert(squadMembers).values({ id: ulid(), squadId: id, userId, role: "owner", joinedAt: now });
  return c.json({ squad: await loadSquadDetail(db, id) });
});

async function isSquadMember(db: Db, squadId: string, userId: string): Promise<boolean> {
  const [row] = await db
    .select({ id: squadMembers.id })
    .from(squadMembers)
    .where(and(eq(squadMembers.squadId, squadId), eq(squadMembers.userId, userId)))
    .limit(1);
  return !!row;
}

app.get("/:id", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const squadId = c.req.param("id");
  if (!(await isSquadMember(db, squadId, userId))) return c.json({ error: "not_found" }, 404);
  const detail = await loadSquadDetail(db, squadId);
  if (!detail) return c.json({ error: "not_found" }, 404);
  return c.json({ squad: detail });
});

app.post("/:id/goals", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const squadId = c.req.param("id");
  if (!(await isSquadMember(db, squadId, userId))) return c.json({ error: "not_found" }, 404);
  const { title, metricType, targetValue, periodStart, periodEnd } = await c.req.json();
  await db.insert(squadGoals).values({ id: ulid(), squadId, title, metricType, targetValue, periodStart, periodEnd });
  return c.json({ squad: await loadSquadDetail(db, squadId) });
});

app.post("/:id/cheer", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const squadId = c.req.param("id");
  if (!(await isSquadMember(db, squadId, userId))) return c.json({ error: "not_found" }, 404);
  const members = await db.select().from(squadMembers).where(eq(squadMembers.squadId, squadId));
  const others = members.filter((m) => m.userId !== userId);
  if (others.length > 0) {
    await db.insert(nudges).values(others.map((m) => ({ id: ulid(), fromUserId: userId, toUserId: m.userId, type: "clap" as const, createdAt: new Date() })));
  }
  return c.json({ ok: true, cheered: others.length });
});

export default app;
