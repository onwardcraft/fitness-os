/**
 * Timezone-safe date helpers. Workers run in UTC; all "what day is it for this
 * user" logic must go through these so streaks/daily-scores never shift across
 * DST or when a user travels.
 */

export type IsoDateString = string; // "YYYY-MM-DD"

export function localDateString(date: Date, timeZone: string): IsoDateString {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${map.year}-${map.month}-${map.day}`;
}

export function localDayOfWeek(date: Date, timeZone: string): number {
  // 0 = Sunday ... 6 = Saturday
  const weekday = new Intl.DateTimeFormat("en-US", { timeZone, weekday: "short" }).format(date);
  const map: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  return map[weekday] ?? 0;
}

export function addDays(iso: IsoDateString, days: number): IsoDateString {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

export function daysBetween(a: IsoDateString, b: IsoDateString): number {
  const [ay, am, ad] = a.split("-").map(Number);
  const [by, bm, bd] = b.split("-").map(Number);
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / msPerDay);
}

export function isConsecutiveDay(previous: IsoDateString, current: IsoDateString): boolean {
  return daysBetween(previous, current) === 1;
}
