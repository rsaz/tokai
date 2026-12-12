/**
 * Self-check for the "back at" clock on a spent limit (#77). Run: `node src/lib/backAt.check.ts`.
 * Prints "backAt checks passed" or throws. Patterns, not exact strings: the format follows the locale.
 */
import { backAtText } from "./backAt.ts";

const failures: string[] = [];
function assert(ok: unknown, msg: string) {
  if (!ok) failures.push(msg);
}
const env = (globalThis as unknown as { process: { env: Record<string, string> } }).process.env;
env.TZ = "America/Sao_Paulo";
const at = (iso: string) => Math.floor(Date.parse(iso) / 1000);
const now = at("2026-12-11T15:33:00-03:00"); // a Friday afternoon

const today = backAtText(at("2026-12-11T18:25:00-03:00"), now);
assert(today?.startsWith("back at ") && today.includes("18") && today.includes("25"), `later today: "${today}"`);
const midnight = backAtText(at("2026-12-12T00:05:00-03:00"), now);
assert(
  midnight && !midnight.includes("24") && /00/.test(midnight),
  `just after midnight is 00:05, not 24:05: "${midnight}"`,
);
assert(midnight && !midnight.startsWith("back at "), `tomorrow names its day: "${midnight}"`);
const week = backAtText(at("2026-12-15T09:00:00-03:00"), now);
assert(week && !week.startsWith("back at ") && /09/.test(week), `within the week, a day and a time: "${week}"`);
const month = backAtText(at("2026-12-30T09:00:00-03:00"), now);
assert(month && !/09/.test(month) && month.includes("30"), `a month out, the date only: "${month}"`);
assert(backAtText(null, now) === null, "an unknown reset invented a time");
assert(backAtText(now - 60, now) === null, "a reset already past still shows a time");
assert(backAtText(now, now) === null, "a reset right now still shows a time");

if (failures.length) throw new Error(`backAt checks failed:\n${failures.join("\n")}`);
console.log("backAt checks passed");
