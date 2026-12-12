import { Show } from "solid-js";
import { backAtClock } from "../lib/resetClock";
import { trayRing } from "../lib/trayRings";
import type { ProviderUsage } from "../lib/types";
import { blockedNow } from "../lib/useFirst";
import "../styles/attention.css";

/**
 * "Limit reached" beside a tool's name on the All tab, while the tool cannot be used: its main
 * limit or a whole-tool limit is spent. The same rule as the tray ring's badge (`trayRing`);
 * hover says which limit and when it comes back. A full side pool never shows it.
 * With a known reset, the mark also says when usage is available again ("back at 18:25").
 */
export default function ToolWarning(props: { provider: ProviderUsage | undefined }) {
  const ring = () => (props.provider ? trayRing(props.provider, Date.now() / 1000) : null);
  return (
    <Show when={ring()?.alert ? ring() : null}>
      {(r) => {
        const provider = props.provider;
        if (!provider) return null;
        const now = Date.now() / 1000;
        const backAt = blockedNow(provider, now)?.backAt ?? null;
        const clock = backAtClock(backAt, now);
        return (
          <span class="tool-flag" title={clock ? `${r().summary}, back at ${clock}` : r().summary}>
            {clock ? `Limit reached · back at ${clock}` : "Limit reached"}
          </span>
        );
      }}
    </Show>
  );
}
