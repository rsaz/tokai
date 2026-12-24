import { createEffect, createSignal, For, on, onCleanup, Show } from "solid-js";
import { ModelMark } from "../../components/icons";
import { deletions } from "../../lib/dailyTotals";
import { readResetLog, SOURCE_ORDER } from "../../lib/history";
import { resetTime } from "../../lib/resetClock";
import { firstReset, type ResetSeries, resetSeries, slotTitle } from "../../lib/resetLog";
import { TOOL_NAMES } from "../../lib/sessions";
import type { ProviderUsage, ResetWindow, SourceId } from "../../lib/types";
import "../../styles/reset-log.css";

/** What each limit had left at its last resets: a small chart per limit, never one total across them. */
export default function ResetLog(props: { providers: ProviderUsage[]; source: SourceId; now: number }) {
  const [log, setLog] = createSignal<ResetWindow[] | null>(null);
  const [error, setError] = createSignal("");
  let gone = false;
  onCleanup(() => (gone = true));

  async function load() {
    try {
      const windows = await readResetLog();
      if (gone) return;
      setLog(windows);
      setError("");
    } catch (err) {
      if (!gone) setError(String(err));
    }
  }
  // A refresh may have closed a window.
  createEffect(on([() => props.providers, deletions], () => void load()));

  const rows = () => resetSeries(log() ?? [], props.source, SOURCE_ORDER, props.now / 1000);
  const next = () => firstReset(props.providers, props.now / 1000);

  return (
    <section class="card">
      <h2 class="card__title">Left at each reset</h2>
      <Show when={error()}>
        <p class="reset-log__note">Past resets could not be read: {error()}.</p>
      </Show>
      <Show when={log() && !error() && !rows().length}>
        <p class="reset-log__note">
          Each time a limit resets, Tokai notes how much of it was left. It starts now: the tools keep no record of past
          resets.
          <Show when={next()}>
            {(first) =>
              ` First up: ${TOOL_NAMES[first().source]} ${first().label}, ${resetTime(first().at, props.now / 1000)}.`
            }
          </Show>
        </p>
      </Show>
      <div class="reset-log">
        <For each={rows()}>{(row) => <LimitResets row={row} now={props.now / 1000} />}</For>
      </div>
    </section>
  );
}

function summary(row: ResetSeries): string {
  if (row.average === null) return "no reading close to a reset yet";
  return row.read === 1 ? "left at the last reset" : `left on average, ${row.read} resets`;
}

function LimitResets(props: { row: ResetSeries; now: number }) {
  return (
    <div class="reset-log__limit">
      <div class="reset-log__head">
        <ModelMark source={props.row.source} />
        <span class="limit__label">{props.row.label}</span>
      </div>
      <div class="reset-log__stat">
        <Show when={props.row.average !== null}>
          <strong>{props.row.average}%</strong>
        </Show>
        <span>{summary(props.row)}</span>
      </div>
      <ul
        class="reset-log__cols"
        aria-label={`${TOOL_NAMES[props.row.source]} ${props.row.label}: left at each reset, oldest first`}
      >
        <For each={props.row.slots}>
          {(slot) => (
            <li class={`reset-log__col is-${slot.kind}`} data-tip={slotTitle(slot, props.now)}>
              <Show when={slot.kind !== "unknown" && slot.left > 0 && slot}>
                {(read) => <span class={`series-${props.row.source}`} style={{ height: `${read().left}%` }} />}
              </Show>
              <span class="reset-log__text">{slotTitle(slot, props.now)}</span>
            </li>
          )}
        </For>
      </ul>
    </div>
  );
}
