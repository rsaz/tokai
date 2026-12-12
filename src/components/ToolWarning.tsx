import { Show } from "solid-js";
import { backAtText } from "../lib/backAt";
import { trayRing } from "../lib/trayRings";
import type { ProviderUsage } from "../lib/types";
import { blockedNow } from "../lib/useFirst";
import "../styles/attention.css";

/**
 * "Limit reached" beside a tool's name on the All tab, while the tool cannot be used: its main
 * limit or a whole-tool limit is spent. The same rule as the tray ring's badge (`trayRing`).
 * When the reset time is known it adds the clock time the tool comes back ("back at 18:25", #77);
 * hover says which limit, and both the countdown and the clock time. A full side pool never shows it.
 */
export default function ToolWarning(props: { provider: ProviderUsage | undefined }) {
  const flag = () => {
    const provider = props.provider;
    if (!provider) return null;
    const now = Date.now() / 1000;
    const ring = trayRing(provider, now);
    if (!ring?.alert) return null;
    const back = backAtText(blockedNow(provider, now)?.backAt ?? null, now);
    return { back, title: back ? `${ring.summary} (${back.replace(/^back /, "")})` : ring.summary };
  };
  return (
    <Show when={flag()}>
      {(f) => (
        <span class="tool-flag" title={f().title}>
          Limit reached{f().back ? ` · ${f().back}` : ""}
        </span>
      )}
    </Show>
  );
}
