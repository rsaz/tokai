import type { ActiveSession } from "../lib/types";

/** Browser-preview sessions only (never inside the app): made-up titles and projects. */
export function sampleSessions(): ActiveSession[] {
  const now = Math.floor(Date.now() / 1000);
  const session = (
    source: ActiveSession["source"],
    title: string,
    project: string,
    model: string,
    ageMin: number,
    idleMin: number,
    hourTokens: number,
    contextTokens: number,
  ): ActiveSession => ({
    source,
    id: `${source}-${title.length}-${project}`,
    title,
    project,
    model,
    startedAt: now - ageMin * 60,
    lastAt: now - idleMin * 60,
    hourTokens,
    contextTokens,
    // The busiest preview session reads files itself, so the Caller reads flag shows.
    reads: hourTokens > 500_000 ? 138 : Math.round(hourTokens / 20_000),
    wakeups: 0,
    turns: Math.round(ageMin * 1.5),
    prompts: Math.max(1, Math.round(ageMin / 60)),
    subagents: [],
    subagentCount: 0,
  });
  /** Token speed of the newest turn, as Claude Code, Codex and OpenCode logs give it. Antigravity has none. */
  const timed = (s: ActiveSession, tokS: number, output: number, recent: number): ActiveSession => ({
    ...s,
    lastTurnTokS: tokS,
    lastTurnOutput: output,
    lastTurnMs: Math.round((output / tokS) * 1000),
    lastTurnAt: s.lastAt,
    recentTokS: recent,
    burnPerMin: s.lastAt > now - 300 ? Math.round(s.hourTokens / 25) : 0,
  });
  const lead = timed(session(
    "claude",
    "Migrate the buy menu to the base UI",
    "storefront",
    "claude-opus-5-5",
    42,
    0.3,
    612_000,
    206_000,
  ), 48.3, 1_420, 61.5);
  // The lead session runs two workers, so the agents chip shows.
  lead.subagents = [
    { id: "a1", name: "Port the price table", model: "claude-sonnet-5-5", lastAt: now - 40 },
    { id: "a2", name: "Scan the menu tests", model: "claude-haiku-5-5", lastAt: now - 1500 },
  ];
  lead.subagentCount = 2;
  const parent = timed(session(
    "codex",
    "Add the retry queue to the sync worker",
    "sync-worker",
    "gpt-6.1-terra",
    18,
    1,
    214_000,
    93_000,
  ), 37.4, 812, 39.0);
  const child = timed(
    session("codex", "Untitled session", "storefront", "gpt-6.1-terra", 7, 22, 24_000, 41_000),
    41.2,
    388,
    40.1,
  );
  child.parentId = parent.id;
  parent.subagents = [{ id: child.id, name: child.title, model: child.model, lastAt: child.lastAt }];
  parent.subagentCount = 1;
  return [
    lead,
    timed(
      session("claude", "Strata terrain editor follow-up", "world-editor", "claude-opus-5-5", 25, 4, 388_000, 452_000),
      24.1,
      2_960,
      33.8,
    ),
    parent,
    timed(
      session("claude", "Card consistency and benchmark dots", "dashboard", "claude-fable-5-2", 960, 12, 71_000, 95_000),
      71.6,
      640,
      68.2,
    ),
    session("agy", "Review the export schema", "data-pipeline", "gemini-4-neon", 33, 2, 158_000, 88_000),
    timed(
      session(
      "opencode",
      "Fix the flaky date parser test",
      "sync-worker",
      "opencode-go/deepseek-v4.1-flash",
      11,
      6,
      46_000,
      52_000,
      ),
      112.5,
      930,
      104.0,
    ),
    child,
  ];
}
