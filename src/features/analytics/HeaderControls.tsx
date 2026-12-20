/** The Analytics header's range picker and layout edit controls. */
import { For } from "solid-js";
import { LayoutIcon } from "../../components/icons";
import { RANGES, type RangeKey } from "../../lib/historyRanges";

export function RangePicker(props: { range: RangeKey; onRange: (range: RangeKey) => void }) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: moved from AnalyticsView as is; a fieldset brings its own border and padding
    <div class="range" role="group" aria-label="Range">
      <For each={RANGES}>
        {(item) => (
          <button
            class={`range__btn${props.range === item.id ? " is-active" : ""}`}
            type="button"
            aria-pressed={props.range === item.id}
            title={`${item.text[0].toUpperCase()}${item.text.slice(1)}, by ${item.grain}`}
            onClick={() => props.onRange(item.id)}
          >
            {item.label}
          </button>
        )}
      </For>
    </div>
  );
}

/** Shown in layout edit mode, above the cards. */
export function LayoutBar(props: { onReset: () => void; onDone: () => void }) {
  return (
    <div class="layout-bar" role="status">
      <span>Drag a card to move it. The others make room. Drop it on a view in the sidebar to move it there.</span>
      <button type="button" class="layout-bar__btn" onClick={props.onReset}>
        Reset
      </button>
      <button type="button" class="layout-bar__btn is-primary" onClick={props.onDone}>
        Done
      </button>
    </div>
  );
}

/** The icon that turns layout edit mode on and off. */
export function EditLayoutButton(props: { editing: boolean; onToggle: () => void }) {
  return (
    <button
      class={`sync-btn layout-btn${props.editing ? " is-active" : ""}`}
      type="button"
      aria-pressed={props.editing}
      aria-label="Edit layout"
      onClick={props.onToggle}
      title={props.editing ? "Done editing the layout" : "Edit layout: drag cards to move them"}
    >
      <LayoutIcon />
    </button>
  );
}
