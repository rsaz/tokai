import type { UsageSnapshot } from "./types";

/** Seconds after a reset before reading again, so the provider's meter has turned over (#79). */
export const RESET_GRACE_SECS = 5;
/** A reset-aligned read never follows another one sooner than this, whatever a provider reports. */
export const MIN_RESET_GAP_SECS = 30;
/** Resets further out wait: a periodic refresh comes first and schedules them again. */
const HORIZON_SECS = 24 * 3600;

/**
 * "5d 17h", "2h 52m", "14m", "now": the countdown Rust writes into `resetsIn`
 * (`format_resets_in_unix`), worked out here so it can tick between reads.
 */
export function countdownText(secs: number): string {
  if (secs <= 0) return "now";
  const days = Math.floor(secs / 86_400);
  const hours = Math.floor((secs % 86_400) / 3600);
  const mins = Math.floor((secs % 3600) / 60);
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}

/**
 * The snapshot with every countdown worked out again for `now` from its `resetsAt`, so the
 * panel, Analytics and the tray count down between reads (#79). Limits without a reset time
 * keep the text the provider gave ("weekly", "unknown", …). Nothing is fetched.
 */
export function liveSnapshot(snapshot: UsageSnapshot, now: number): UsageSnapshot {
  if (!snapshot.providers.some((p) => p.limits.some((l) => l.resetsAt))) return snapshot;
  return {
    ...snapshot,
    providers: snapshot.providers.map((p) =>
      p.limits.some((l) => l.resetsAt)
        ? {
            ...p,
            limits: p.limits.map((l) => (l.resetsAt ? { ...l, resetsIn: countdownText(l.resetsAt - now) } : l)),
          }
        : p,
    ),
  };
}

/** Every countdown the snapshot shows, as one string: equal when nothing on screen would change. */
export function countdownsOf(snapshot: UsageSnapshot): string {
  return snapshot.providers.map((p) => p.limits.map((l) => l.resetsIn).join("\u0001")).join("\u0002");
}

/**
 * When to read again because a limit resets (#79): the soonest `resetsAt` still ahead, plus
 * `RESET_GRACE_SECS`, and never within `MIN_RESET_GAP_SECS` of the last such read. Every limit
 * of every tool that reported one counts; limits resetting together share one read. Null when
 * nothing resets within a day (the periodic refresh reschedules it later).
 */
export function nextResetRefresh(snapshot: UsageSnapshot, now: number, lastRead: number | null): number | null {
  const ahead = snapshot.providers
    .flatMap((p) => p.limits.map((l) => l.resetsAt ?? 0))
    .filter((at) => at > now && at - now <= HORIZON_SECS);
  if (!ahead.length) return null;
  const at = Math.min(...ahead) + RESET_GRACE_SECS;
  return lastRead === null ? at : Math.max(at, lastRead + MIN_RESET_GAP_SECS);
}
