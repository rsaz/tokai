import { createSignal, For, Show } from "solid-js";
import { createCopy } from "../../lib/fixPrompts";
import { SHARE_ITEMS } from "../../lib/share";

/**
 * The foot of the Analytics sidebar (issue 148): Share Tokai opens three copy buttons in place
 * (install link, chat message, agent prompt). Each says "Copied" for a moment. Copying keeps the
 * drawer open, so a second item can be copied too.
 */
export default function ShareTokai() {
  const [open, setOpen] = createSignal(false);
  const { copied, copy } = createCopy();
  return (
    <div class="side__share">
      <button
        class="side__btn"
        type="button"
        aria-expanded={open()}
        aria-controls="side-share-items"
        onClick={() => setOpen(!open())}
      >
        <ShareIcon />
        Share Tokai
      </button>
      <Show when={open()}>
        <div id="side-share-items" class="side__share-items">
          <For each={SHARE_ITEMS}>
            {(item) => (
              <button
                class="side__btn side__share-item"
                type="button"
                title={item.hint}
                onClick={() => void copy(item.key, item.text)}
              >
                {copied(item.key) ? "Copied" : item.label}
              </button>
            )}
          </For>
        </div>
      </Show>
    </div>
  );
}

/** Three linked dots: sharing. */
function ShareIcon() {
  return (
    <svg
      class="side__share-icon"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      aria-hidden="true"
    >
      <circle cx="12" cy="3.5" r="1.75" />
      <circle cx="4" cy="8" r="1.75" />
      <circle cx="12" cy="12.5" r="1.75" />
      <path d="m5.55 7.1 4.9-2.7M5.55 8.9l4.9 2.7" />
    </svg>
  );
}
