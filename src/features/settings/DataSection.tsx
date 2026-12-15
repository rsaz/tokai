import { Setting, SettingsSection } from "./Setting";

function cacheFolder(): string {
  const ua = navigator.userAgent;
  if (/Mac/i.test(ua)) return "~/Library/Caches/tokai";
  if (/Win/i.test(ua)) return "%LOCALAPPDATA%\\tokai";
  return "~/.cache/tokai";
}

/** Settings → Your data: what Tokai reads, what it sends where, and what it keeps. Nothing to set. */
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
        </ul>
      </Setting>
    </SettingsSection>
  );
}
