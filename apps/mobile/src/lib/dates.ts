/**
 * The device is already running in the user's local timezone, so — unlike
 * the server, which runs in UTC and has to look up `profiles.timezone` —
 * the client just needs to avoid `Date.prototype.toISOString()`, which is
 * always UTC and can land on the wrong calendar day near midnight local time.
 */
export function localDateString(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
