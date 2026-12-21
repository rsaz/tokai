import type { SourceId } from "./types";

export type ProviderSource = Exclude<SourceId, "all">;

/** The terminal command that signs a tool in, shown with a Copy button in Analytics → Sources (issue 170). */
export interface SignInCommand {
  command: string;
  /** What to do once it runs, or the other way to sign in. */
  after: string;
}

/**
 * Checked against each tool's own `--help` (2026-12-21): `claude auth login`, `codex login`,
 * `agent login` (Cursor CLI), `opencode auth login`. agy has no login subcommand; it asks on start.
 * Tokai only shows these; it never runs them.
 */
export const SIGN_IN_COMMANDS: Record<ProviderSource, SignInCommand> = {
  claude: { command: "claude auth login", after: "Or open the Claude app and sign in there." },
  codex: { command: "codex login", after: "Sign in with ChatGPT when the browser opens." },
  cursor: { command: "agent login", after: "That is the Cursor CLI. With the Cursor app, sign in there instead." },
  opencode: { command: "opencode auth login", after: "Choose OpenCode Go when it asks for a provider." },
  agy: { command: "agy", after: "Sign in with Google when it asks." },
};

/** Numbered steps on a tool that is not connected; step 2 points at the command under them. */
export const CONNECT_STEPS: Record<ProviderSource, string[]> = {
  claude: [
    "Install Claude Code, or the Claude app.",
    "Sign in: run the command below in a terminal, or open the Claude app and sign in.",
    "Tokai picks it up on the next refresh.",
  ],
  codex: [
    "Install Codex (on Windows it may run inside WSL; keep WSL started).",
    "Sign in: run the command below in a terminal (inside WSL if Codex runs there).",
    "Tokai picks it up on the next refresh.",
  ],
  cursor: [
    "Install Cursor, or the Cursor CLI (agent).",
    "Sign in: open Cursor and sign in, or run the command below for the CLI.",
    "Tokai picks it up on the next refresh.",
  ],
  opencode: [
    "Install OpenCode.",
    "Sign in: run the command below in a terminal and choose OpenCode Go.",
    "Tokai picks it up on the next refresh.",
  ],
  agy: [
    "Install the Antigravity CLI (agy). The Antigravity app alone is not enough: Tokai reads limits through agy.",
    "Sign in: run the command below in a terminal and sign in with Google.",
    "Tokai picks it up on the next refresh.",
  ],
};
