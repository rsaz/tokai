import { type Accessor, createEffect, createMemo, createSignal, onCleanup } from "solid-js";
import { countdownsOf, liveSnapshot, nextResetRefresh } from "./liveResets";
import type { UsageSnapshot } from "./types";

const nowSecs = () => Date.now() / 1000;

/**
 * The snapshot as shown: countdowns worked out from `resetsAt` between reads (#79). The time is
 * checked every 5 s, but a new snapshot goes out only when some countdown's text changes, so the
 * panel redraws about once a minute and is never more than a few seconds behind.
 */
export function createLiveSnapshot(snapshot: Accessor<UsageSnapshot>): Accessor<UsageSnapshot> {
  const [tick, setTick] = createSignal(0);
  const timer = window.setInterval(() => setTick((n) => n + 1), 5_000);
  onCleanup(() => window.clearInterval(timer));
  let last: { read: UsageSnapshot; shown: UsageSnapshot; text: string } | null = null;
  return createMemo(() => {
    tick();
    const read = snapshot();
    const shown = liveSnapshot(read, nowSecs());
    const text = countdownsOf(shown);
    if (last && last.read === read && last.text === text) return last.shown;
    last = { read, shown, text };
    return shown;
  });
}

/**
 * When the panel reads usage again: every `refreshMs` (the user's interval), and also just after
 * the soonest limit reset (#79). Each new snapshot schedules the next reset read, so a reset the
 * provider moves is followed and limits resetting together share one read. A computer asleep at
 * the reset reads on waking.
 */
export function createRefreshSchedule(
  refreshMs: Accessor<number>,
  snapshot: Accessor<UsageSnapshot>,
  refresh: () => void,
): void {
  createEffect(() => {
    const timer = window.setInterval(refresh, refreshMs());
    onCleanup(() => window.clearInterval(timer));
  });
  let lastRead: number | null = null;
  createEffect(() => {
    const at = nextResetRefresh(snapshot(), nowSecs(), lastRead);
    if (at === null) return;
    const timer = window.setTimeout(
      () => {
        lastRead = nowSecs();
        refresh();
      },
      Math.max(0, (at - nowSecs()) * 1000),
    );
    onCleanup(() => window.clearTimeout(timer));
  });
}
