import { createSignal, Show } from "solid-js";
import { deleteDailyTotals } from "../../lib/dailyTotals";
import { isBrowserPreview } from "../../lib/usage";
import { Setting, SettingsSection } from "./Setting";

function cacheFolder(): string {
  const ua = navigator.userAgent;
  if (/Mac/i.test(ua)) return "~/Library/Caches/tokai";
  if (/Win/i.test(ua)) return "%LOCALAPPDATA%\\tokai";
  return "~/.cache/tokai";
}

function savedFile(name: string): string {
  const ua = navigator.userAgent;
  if (/Mac/i.test(ua)) return `~/Library/Application Support/tokai/${name}`;
  if (/Win/i.test(ua)) return `%APPDATA%\\tokai\\${name}`;
  return `~/.config/tokai/${name}`;
}

const KEPT =
  "Claude Code deletes its own logs, after 30 days unless you changed that, so its older days exist only in Tokai's daily totals. No tool keeps what a limit had left at its past resets. Deleting both cannot be undone; the tokens the tools still have on record are counted again.";

/** Deletes the daily totals and past resets, on a second click: neither can be read again in full. */
function SavedHistory() {
  const [asking, setAsking] = createSignal(false);
  const [note, setNote] = createSignal("");

  async function remove() {
    setAsking(false);
    try {
      await deleteDailyTotals();
      setNote("Deleted. Tokai starts again from what the tools still have on record.");
    } catch (err) {
      setNote(`Could not delete: ${String(err)}`);
    }
  }

  return (
    <Setting
      label="Saved usage history"
      find="delete clear erase reset daily totals 12 months 24 months long range limit resets left"
      live
      hint={note() || KEPT}
    >
      <Show
        when={asking()}
        fallback={
          <button type="button" class="analytics__back" disabled={isBrowserPreview} onClick={() => setAsking(true)}>
            Delete
          </button>
        }
      >
        <button type="button" class="analytics__back" onClick={() => setAsking(false)}>
          Keep
        </button>
        <button type="button" class="analytics__back" onClick={() => void remove()}>
          Delete for good
        </button>
      </Show>
    </Setting>
  );
}

/** Settings → Your data: what Tokai reads, what it sends where, and what it keeps. */
export default function DataSection() {
  return (
    <SettingsSection id="data" title="Your data" find="privacy security">
      <Setting
        label="What Tokai reads, sends and keeps"
        find="sign-in token credentials upload network telemetry cache folder delete logs"
        stack
      >
        <ul class="settings-facts">
          <li>
            Tokai reads each tool's sign-in read-only. It never changes, refreshes or stores another tool's tokens. The
            only key it keeps is a Console Admin key you paste under Claude Console spend, in a file only you can read.
          </li>
          <li>
            Logs on this computer are read in place. Nothing is uploaded; the only requests are to each tool's own usage
            service, plus the public reset feed at agentresets.com when its alerts are on, your ntfy or Telegram channel
            when you switch one on, Anthropic's Cost Analytics when you save a Console Admin key, and GitHub for Tokai's
            own updates and release notes (Settings → Updates).
          </li>
          <li>
            Its own cache (the last live Claude reading and the token-history index) is in <code>{cacheFolder()}</code>.
            Deleting that folder is safe; Tokai rebuilds it.
          </li>
          <li>
            For the 90D, 12M and 24M charts it saves daily totals in <code>{savedFile("daily-totals.json")}</code>: the
            day, tool, model, and token and request counts. No prompts, files or project names. Days older than 24
            months are dropped.
          </li>
          <li>
            For Limits → Left at each reset it saves one line per finished limit window in{" "}
            <code>{savedFile("limit-resets.json")}</code>: the tool, the limit, when it reset and the last percentage
            read. 5-hour windows are dropped after 90 days, longer ones after 24 months, so the file stays small.
          </li>
        </ul>
      </Setting>
      <SavedHistory />
    </SettingsSection>
  );
}
