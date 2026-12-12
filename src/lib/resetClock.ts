/**
 * The absolute local reset time for a blocked limit: the clock time, prefixed
 * with a weekday when the reset is not today. Pure, so
 * `node --import tsx src/lib/resetClock.check.ts` can check it.
 */

/** Clock time of `at` (unix seconds), in the user's locale (24h). */
export function clockTime(at: number): string {
  return new Date(at * 1000).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit", hour12: false });
}

/** Clock text for a reset: the time, with a weekday when the reset is not today. */
export function resetClock(at: number, now: number): string {
  const date = new Date(at * 1000);
  if (date.toDateString() === new Date(now * 1000).toDateString()) return clockTime(at);
  return `${date.toLocaleDateString(undefined, { weekday: "short" })} ${clockTime(at)}`;
}

/**
 * The clock for a blocked limit's back time: the reset's clock text, or null
 * when the reset is unknown or already past.
 */
export function backAtClock(backAt: number | null, now: number): string | null {
  if (backAt === null || backAt <= now) return null;
  return resetClock(backAt, now);
}
