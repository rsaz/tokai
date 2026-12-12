const DAY = 86_400;

/**
 * When a spent limit comes back, as a clock time (#77): "back at 18:25" later today,
 * "back Fri 18:25" within the week, "back Dec 30" further out (monthly limits). A 24-hour
 * clock, as Analytics shows times. Null when the time is unknown or already past: never invented.
 */
export function backAtText(backAt: number | null, now: number): string | null {
  if (backAt === null || backAt <= now) return null;
  const at = new Date(backAt * 1000);
  const time = at.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  if (at.toDateString() === new Date(now * 1000).toDateString()) return `back at ${time}`;
  // Under six days a weekday names one day only.
  if (backAt - now < 6 * DAY) return `back ${at.toLocaleDateString(undefined, { weekday: "short" })} ${time}`;
  return `back ${at.toLocaleDateString(undefined, { month: "short", day: "numeric" })}`;
}
