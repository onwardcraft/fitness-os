import { eq } from "drizzle-orm";
import { localDateString } from "@fitness-os/shared";
import type { Db } from "./db";
import { profiles } from "../db/schema";

export async function getUserTimezone(db: Db, userId: string): Promise<string> {
  const [profile] = await db.select({ timezone: profiles.timezone }).from(profiles).where(eq(profiles.userId, userId)).limit(1);
  return profile?.timezone ?? "UTC";
}

/** "Today" in the user's local timezone, as YYYY-MM-DD. */
export async function todayForUser(db: Db, userId: string): Promise<string> {
  return localDateString(new Date(), await getUserTimezone(db, userId));
}
