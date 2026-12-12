/**
 * Self-check for the absolute reset clock. Run: `node --import tsx src/lib/resetClock.check.ts`.
 */
import { backAtClock, clockTime, resetClock } from "./resetClock.ts";

const failures: string[] = [];
const assert = (ok: unknown, msg: string) => void (ok || failures.push(msg));

const DAY = 86_400;
// Local noon, so a reset later today is later than `now` but the same day.
const noon = new Date(2026, 11, 10, 12, 0, 0).getTime() / 1000;
const clock = (at: number) => clockTime(at);

// A reset later today: the time only, no weekday.
assert(resetClock(noon + 3600, noon) === clock(noon + 3600), "a reset later today has no weekday");
// A reset tomorrow: the time with a weekday prefix.
const tomorrow = noon + DAY;
const tomorrowText = resetClock(tomorrow, noon);
assert(
  tomorrowText.endsWith(clock(tomorrow)) && /^[A-Za-z]{3} /.test(tomorrowText),
  `a reset not today is prefixed with a weekday: ${tomorrowText}`,
);
// A back time that is unknown or already past gives no clock.
assert(backAtClock(null, noon) === null, "an unknown back time has no clock");
assert(backAtClock(noon - 60, noon) === null, "a past back time has no clock");
// A future back time gives the clock, for the "back at" hint.
assert(backAtClock(noon + 3600, noon) === clock(noon + 3600), "a future back time has the clock");

if (failures.length) throw new Error(`resetClock checks failed:\n${failures.join("\n")}`);
console.log("resetClock checks passed");
