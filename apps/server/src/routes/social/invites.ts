import { Hono } from "hono";
import { and, eq, isNull } from "drizzle-orm";
import { ulid } from "ulid";
import { requireAuth, type AuthedVariables } from "../../lib/require-auth";
import { createDb } from "../../lib/db";
import { canonicalPair, generateInviteCode } from "../../lib/social";
import { checkRateLimit, clientIp } from "../../lib/rate-limit";
import type { Bindings } from "../../index";
import { invites, squads, squadMembers, friendships, user } from "../../db/schema";

const app = new Hono<{ Bindings: Bindings; Variables: AuthedVariables }>();

app.use("*", requireAuth);

// Get-or-create the caller's personal (non-squad) invite code, used to add a
// direct friend rather than join a squad.
app.get("/mine", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const [existing] = await db
    .select()
    .from(invites)
    .where(and(eq(invites.createdByUserId, userId), isNull(invites.squadId)))
    .limit(1);
  if (existing) return c.json({ invite: existing });

  const row = { id: ulid(), code: generateInviteCode(), createdByUserId: userId, squadId: null, usesCount: 0, expiresAt: null, createdAt: new Date() };
  await db.insert(invites).values(row);
  return c.json({ invite: row });
});

app.post("/redeem", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);

  // Guessing codes is the whole attack here — throttle per-IP regardless of
  // whether the guess hits, separately from the general per-account limits.
  const rl = await checkRateLimit(db, `invite-redeem:${clientIp(c.req.raw)}`, { windowMs: 60_000, max: 10 });
  if (!rl.allowed) {
    c.header("Retry-After", String(rl.retryAfterSeconds));
    return c.json({ error: "too_many_attempts" }, 429);
  }

  const { code } = await c.req.json();

  const [squad] = await db.select().from(squads).where(eq(squads.inviteCode, code)).limit(1);
  if (squad) {
    await db
      .insert(squadMembers)
      .values({ id: ulid(), squadId: squad.id, userId, role: "member", joinedAt: new Date() })
      .onConflictDoNothing({ target: [squadMembers.squadId, squadMembers.userId] });
    return c.json({ type: "squad", squad });
  }

  const [invite] = await db.select().from(invites).where(eq(invites.code, code)).limit(1);
  if (invite) {
    if (invite.createdByUserId === userId) return c.json({ error: "cannot_redeem_own_invite" }, 400);
    const [low, high] = canonicalPair(userId, invite.createdByUserId);
    const now = new Date();
    await db
      .insert(friendships)
      .values({ id: ulid(), userIdLow: low, userIdHigh: high, status: "accepted", requestedByUserId: invite.createdByUserId, createdAt: now, updatedAt: now })
      .onConflictDoUpdate({ target: [friendships.userIdLow, friendships.userIdHigh], set: { status: "accepted", updatedAt: now } });
    await db.update(invites).set({ usesCount: invite.usesCount + 1 }).where(eq(invites.id, invite.id));

    const [inviter] = await db.select().from(user).where(eq(user.id, invite.createdByUserId)).limit(1);
    return c.json({ type: "friend", friend: inviter ? { id: inviter.id, name: inviter.name } : null });
  }

  return c.json({ error: "invalid_code" }, 404);
});

export default app;
