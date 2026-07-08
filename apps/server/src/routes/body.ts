import { Hono } from "hono";
import { and, desc, eq, gte } from "drizzle-orm";
import { ulid } from "ulid";
import { WeightLogSchema, BodyMeasurementSchema, SleepLogSchema } from "@fitness-os/shared";
import { createDb } from "../lib/db";
import { requireAuth, type AuthedVariables } from "../lib/require-auth";
import type { Bindings } from "../index";
import {
  weightLogs,
  bodyMeasurements,
  progressPhotos,
  sleepLogs,
  overloadState,
  exercises as exercisesTable,
} from "../db/schema";

const app = new Hono<{ Bindings: Bindings; Variables: AuthedVariables }>();

app.use("*", requireAuth);

// ---------- weight ----------

app.post("/weight", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const parsed = WeightLogSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: "invalid_input", issues: parsed.error.issues }, 400);
  const { logDate, weightKg, bodyFatPct } = parsed.data;
  await db
    .insert(weightLogs)
    .values({ id: ulid(), userId, logDate, weightKg, bodyFatPct: bodyFatPct ?? null })
    .onConflictDoUpdate({ target: [weightLogs.userId, weightLogs.logDate], set: { weightKg, bodyFatPct: bodyFatPct ?? null } });
  const [row] = await db
    .select()
    .from(weightLogs)
    .where(and(eq(weightLogs.userId, userId), eq(weightLogs.logDate, logDate)))
    .limit(1);
  return c.json({ weightLog: row });
});

app.get("/weight", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const since = c.req.query("since");
  const rows = await db
    .select()
    .from(weightLogs)
    .where(since ? and(eq(weightLogs.userId, userId), gte(weightLogs.logDate, since)) : eq(weightLogs.userId, userId))
    .orderBy(desc(weightLogs.logDate));
  return c.json({ weightLogs: rows });
});

// ---------- measurements ----------

app.post("/measurements", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const parsed = BodyMeasurementSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: "invalid_input", issues: parsed.error.issues }, 400);
  const { logDate, measurementType, valueCm } = parsed.data;
  await db
    .insert(bodyMeasurements)
    .values({ id: ulid(), userId, logDate, measurementType, valueCm })
    .onConflictDoUpdate({
      target: [bodyMeasurements.userId, bodyMeasurements.logDate, bodyMeasurements.measurementType],
      set: { valueCm },
    });
  return c.json({ ok: true });
});

app.get("/measurements", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const rows = await db.select().from(bodyMeasurements).where(eq(bodyMeasurements.userId, userId)).orderBy(desc(bodyMeasurements.logDate));
  return c.json({ measurements: rows });
});

// ---------- progress photos ----------
// Uploads are proxied through the Worker (not true S3-style presigned PUTs —
// that needs R2 access-key SigV4 signing outside the binding API). Simpler
// and still private: the client posts the image to us, we write it to R2 and
// only ever serve it back through an auth-gated read route.

app.post("/photos", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const body = await c.req.parseBody();
  const file = body["file"];
  const pose = (body["pose"] as string) ?? "front";
  if (!(file instanceof File)) return c.json({ error: "file_required" }, 400);

  const id = ulid();
  const r2Key = `${userId}/${id}.jpg`;
  await c.env.PHOTOS.put(r2Key, await file.arrayBuffer(), { httpMetadata: { contentType: file.type || "image/jpeg" } });

  const now = new Date();
  await db.insert(progressPhotos).values({
    id,
    userId,
    takenAt: now,
    pose: pose as "front" | "side" | "back",
    r2Key,
    status: "ready",
    isPrivate: true,
  });
  const [photo] = await db.select().from(progressPhotos).where(eq(progressPhotos.id, id)).limit(1);
  return c.json({ photo });
});

app.get("/photos", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const rows = await db.select().from(progressPhotos).where(eq(progressPhotos.userId, userId)).orderBy(desc(progressPhotos.takenAt));
  return c.json({ photos: rows });
});

app.get("/photos/:id/image", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const [photo] = await db
    .select()
    .from(progressPhotos)
    .where(and(eq(progressPhotos.id, c.req.param("id")), eq(progressPhotos.userId, userId)))
    .limit(1);
  if (!photo) return c.json({ error: "not_found" }, 404);
  const object = await c.env.PHOTOS.get(photo.r2Key);
  if (!object) return c.json({ error: "not_found" }, 404);
  return new Response(object.body, {
    headers: { "Content-Type": object.httpMetadata?.contentType ?? "image/jpeg", "Cache-Control": "private, max-age=86400" },
  });
});

app.delete("/photos/:id", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const [photo] = await db
    .select()
    .from(progressPhotos)
    .where(and(eq(progressPhotos.id, c.req.param("id")), eq(progressPhotos.userId, userId)))
    .limit(1);
  if (!photo) return c.json({ error: "not_found" }, 404);
  await c.env.PHOTOS.delete(photo.r2Key);
  await db.delete(progressPhotos).where(eq(progressPhotos.id, photo.id));
  return c.json({ ok: true });
});

// ---------- strength / PRs ----------

app.get("/strength", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const rows = await db
    .select({
      exerciseId: overloadState.exerciseId,
      exerciseName: exercisesTable.name,
      bestWeightKg: overloadState.bestWeightKg,
      bestVolumeKg: overloadState.bestVolumeKg,
      est1RmKg: overloadState.est1RmKg,
      updatedAt: overloadState.updatedAt,
    })
    .from(overloadState)
    .innerJoin(exercisesTable, eq(exercisesTable.id, overloadState.exerciseId))
    .where(eq(overloadState.userId, userId))
    .orderBy(desc(overloadState.est1RmKg));
  return c.json({ lifts: rows });
});

// ---------- sleep ----------

app.post("/sleep", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const parsed = SleepLogSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: "invalid_input", issues: parsed.error.issues }, 400);
  const { logDate, durationMin, sleepScore, bedtime, wakeTime } = parsed.data;
  await db
    .insert(sleepLogs)
    .values({ userId, logDate, durationMin, sleepScore: sleepScore ?? null, bedtime: bedtime ?? null, wakeTime: wakeTime ?? null })
    .onConflictDoUpdate({
      target: [sleepLogs.userId, sleepLogs.logDate],
      set: { durationMin, sleepScore: sleepScore ?? null, bedtime: bedtime ?? null, wakeTime: wakeTime ?? null },
    });
  return c.json({ ok: true });
});

app.get("/sleep", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const rows = await db.select().from(sleepLogs).where(eq(sleepLogs.userId, userId)).orderBy(desc(sleepLogs.logDate));
  return c.json({ sleepLogs: rows });
});

export default app;
