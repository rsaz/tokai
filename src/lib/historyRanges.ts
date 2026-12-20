/** The ranges Analytics → Usage offers, and where each one starts. */

export type RangeKey = "today" | "7d" | "30d" | "90d" | "12m" | "24m";

/** `grain` is one column of the chart. Long ranges are drawn from Tokai's daily totals (issue 154). */
export const RANGES: { id: RangeKey; label: string; text: string; grain: string; long?: true }[] = [
  { id: "today", label: "Today", text: "today", grain: "hour" },
  { id: "7d", label: "7D", text: "last 7 days", grain: "day" },
  { id: "30d", label: "30D", text: "last 30 days", grain: "day" },
  { id: "90d", label: "90D", text: "last 13 weeks", grain: "week", long: true },
  { id: "12m", label: "12M", text: "last 12 months", grain: "week", long: true },
  { id: "24m", label: "24M", text: "last 24 months", grain: "month", long: true },
];

export const rangeOf = (range: RangeKey) => RANGES.find((r) => r.id === range) ?? RANGES[0];

/** Days back to a range's first day, before it is moved to the start of its week. */
const DAYS_BACK = { today: 0, "7d": 6, "30d": 29, "90d": 84, "12m": 364 } as const;

/**
 * Local midnight of the range's first day, in unix seconds: Today = since
 * midnight. Ranges drawn by week start on a Monday and 24M on the first of a
 * month, so the first column is never a cut one.
 */
export function rangeStart(range: RangeKey, now = new Date()): number {
  const start =
    range === "24m"
      ? new Date(now.getFullYear(), now.getMonth() - 23, 1)
      : new Date(now.getFullYear(), now.getMonth(), now.getDate() - DAYS_BACK[range]);
  if (rangeOf(range).grain === "week") start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  return Math.floor(start.getTime() / 1000);
}
