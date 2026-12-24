import { createSignal, For, onCleanup, Show } from "solid-js";
import { createCopy } from "../lib/fixPrompts";
import { t } from "../lib/i18n";
import { shareItems } from "../lib/share";
import "../styles/share.css";
import { ExternalIcon, ShareIcon } from "./icons";

/**
 * The quick panel's last row: Open Analytics, and beside it a share button (issue 148). Its menu
 * opens above the row, over the cards, so the panel keeps its size; it offers the same three
 * copies as Analytics' Share Tokai. Escape or a click outside closes it.
 */
export default function PanelFooter(props: { onOpenAnalytics: () => void }) {
  const [open, setOpen] = createSignal(false);
  const { copied, copy } = createCopy();
  let row: HTMLElement | undefined;
  let toggle: HTMLButtonElement | undefined;
  const close = (focusToggle = false) => {
    setOpen(false);
    if (focusToggle) toggle?.focus();
  };
  const onPointer = (event: PointerEvent) => {
    if (open() && row && !row.contains(event.target as Node)) close();
  };
  const onKey = (event: KeyboardEvent) => {
    if (open() && event.key === "Escape") close(true);
  };
  document.addEventListener("pointerdown", onPointer);
  document.addEventListener("keydown", onKey);
  onCleanup(() => {
    document.removeEventListener("pointerdown", onPointer);
    document.removeEventListener("keydown", onKey);
  });
  return (
    <footer class="panel__footer" ref={row}>
      <button class="panel__analytics" type="button" onClick={props.onOpenAnalytics}>
        <span>{t("panel.openAnalytics")}</span>
        <ExternalIcon />
      </button>
      <button
        ref={toggle}
        class="panel__share"
        type="button"
        aria-label={t("share.title")}
        title={t("share.title")}
        aria-haspopup="menu"
        aria-expanded={open()}
        onClick={() => setOpen(!open())}
      >
        <ShareIcon />
      </button>
      <Show when={open()}>
        <div class="panel__share-menu" role="menu" aria-label={t("share.title")}>
          <For each={shareItems()}>
            {(item, i) => (
              <button
                ref={(el) => i() === 0 && queueMicrotask(() => el.focus())}
                type="button"
                role="menuitem"
                title={item.hint}
                onClick={() => void copy(item.key, item.text)}
              >
                {copied(item.key) ? t("share.copied") : item.label}
              </button>
            )}
          </For>
        </div>
      </Show>
    </footer>
  );
}
