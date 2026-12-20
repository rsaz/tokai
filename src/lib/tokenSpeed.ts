/**
 * Token speed (issue 101): output tokens per second of a model's timed turns, read
 * from the tools' own logs (`src-tauri/src/providers/history/speed.rs`). A
 * turn runs from the prompt or tool result to the end of the reply, so the
 * figure is end to end: the wait for the first token is in it. Presentation
 * only; docs/token-speed.md explains the rules.
 */

import { compact } from "./history.ts";
import { idleText, TOOL_NAMES } from "./sessions.ts";
import type { ActiveSession, HourBucket } from "./types.ts";

/** A session's speed fades once it has had no new turn for this long. */
export const IDLE_SECS = 120;

/** Tools whose logs say when a reply starts and ends. */
const TIMED: ReadonlySet<string> = new Set(["claude", "codex", "opencode"]);

const END_TO_END = "End to end: includes the wait for the first token.";

/** Output tokens per second, or undefined with no timed output. */
export function tokPerSec(output: number, ms: number): number | undefined {
  return output > 0 && ms > 0 ? (output * 1000) / ms : undefined;
}

/** "24 t/s", "7.5 t/s", or a dash. */
export function speedText(tokS: number | undefined): string {
  if (tokS === undefined) return "—";
  return `${tokS < 10 ? tokS.toFixed(1) : Math.round(tokS)} t/s`;
}

function duration(ms: number): string {
  return ms < 60_000 ? `${(ms / 1000).toFixed(1)} s` : idleText(ms / 1000);
}

/** Why a row has no speed. */
function noSpeed(source: string): string {
  return TIMED.has(source)
    ? "No timed turn yet: turns under 20 output tokens or 0.1 s are left out."
    : `${TOOL_NAMES[source as ActiveSession["source"]] ?? source} does not record when a reply starts and ends, so Tokai shows no speed.`;
}

export type LiveSpeed = { text: string; idle: boolean; title: string };

/** A Live row's speed: the newest timed turn, faded after two idle minutes, with the breakdown for its tooltip. */
export function liveSpeed(s: ActiveSession, now: number): LiveSpeed {
  if (s.lastTurnTokS === undefined) return { text: "—", idle: false, title: noSpeed(s.source) };
  const quiet = now - (s.lastTurnAt ?? s.lastAt);
  const idle = quiet >= IDLE_SECS;
  const last =
    s.lastTurnOutput !== undefined && s.lastTurnMs !== undefined
      ? ` (${s.lastTurnOutput.toLocaleString()} out in ${duration(s.lastTurnMs)})`
      : "";
  const lines = [
    `Last turn: ${speedText(s.lastTurnTokS)}${last}`,
    s.recentTokS !== undefined ? `Recent average: ${speedText(s.recentTokS)}` : "",
    s.burnPerMin !== undefined
      ? `Last 5 minutes: ${compact(s.burnPerMin)} tokens/min${s.source === "claude" && s.subagentCount ? ", subagents included" : ""}`
      : "",
    idle ? `Idle ${idleText(quiet)}: no new turn since.` : "",
    END_TO_END,
  ];
  return { text: speedText(s.lastTurnTokS), idle, title: lines.filter(Boolean).join("\n") };
}

export type ModelSpeed = { text: string; title: string };

/** A model's average over a range: all timed output over all timed time, never a mean of rates. */
export function modelSpeed(row: Pick<HourBucket, "source" | "timedOutput" | "timedMs">): ModelSpeed {
  const output = row.timedOutput ?? 0;
  const ms = row.timedMs ?? 0;
  const tokS = tokPerSec(output, ms);
  if (tokS === undefined) return { text: "—", title: noSpeed(row.source) };
  return {
    text: speedText(tokS),
    title: `${compact(output)} output tokens in ${duration(ms)} of timed turns.\n${END_TO_END}`,
  };
}
