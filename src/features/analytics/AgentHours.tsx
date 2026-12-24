import { createMemo, For, Show } from "solid-js";
import {
  type AgentDay,
  agentDays,
  averageDay,
  hoursText,
  TIMED_TOOLS,
  workingShare,
  workOf,
} from "../../lib/agentHours";
import { clockTime } from "../../lib/resetClock";
import { TOOL_NAMES } from "../../lib/sessions";
import type { SourceId, ToolWork } from "../../lib/types";
import "../../styles/agent-hours.css";

const DAYS = 7;

/** Each of the last days on a 24-hour clock: an agent was working, or none was. */
export default function AgentHours(props: { work: ToolWork[]; source: SourceId; now: number }) {
  const days = createMemo(() => agentDays(workOf(props.work, props.source), DAYS, props.now));
  const worked = () => days().some((d) => d.workingSecs > 0);
  const timed = () => props.source === "all" || TIMED_TOOLS.includes(props.source);
  return (
    <>
      <div class="live__head">
        <div>
          <h2 class="card__title">Agent hours</h2>
          <p class="live__sub">
            An agent is working from the moment you send a prompt until its last step, tools included. All other time is
            idle, also while you write the next prompt.
          </p>
        </div>
        <Show when={worked()}>
          <p class="agent-hours__top">
            <strong>{hoursText(averageDay(days(), props.now))}</strong> working a day ·{" "}
            <strong>{workingShare(days())}%</strong> of the time
          </p>
        </Show>
      </div>
      <Show
        when={worked()}
        fallback={
          <p class="chart-empty">
            {timed()
              ? `No agent worked in the last ${DAYS} days.`
              : `Not measured for ${TOOL_NAMES[props.source as Exclude<SourceId, "all">]}: only for Claude Code, Codex and OpenCode.`}
          </p>
        }
      >
        <div class="agent-hours">
          <For each={days()}>{(day) => <DayRow day={day} />}</For>
          <div class="agent-hours__axis" aria-hidden="true">
            <For each={["00", "06", "12", "18", "24"]}>{(hour) => <span>{hour}</span>}</For>
          </div>
        </div>
        <div class="agent-hours__legend">
          <span class="is-working">Working: at least one agent</span>
          <span class="is-idle">Idle: no agent</span>
          <Show when={props.source === "all"}>
            <em>Measured for Claude Code, Codex and OpenCode</em>
          </Show>
        </div>
      </Show>
    </>
  );
}

function DayRow(props: { day: AgentDay }) {
  const name = () =>
    new Date(props.day.start * 1000).toLocaleDateString(undefined, { weekday: "short", day: "numeric" });
  const share = (secs: number) => `${(secs / (props.day.end - props.day.start)) * 100}%`;
  const band = (kind: "working" | "idle") => (
    <For each={props.day[kind]}>
      {([a, b]) => (
        <span
          class={`agent-hours__span is-${kind}`}
          style={{ left: share(a - props.day.start), width: share(b - a) }}
          data-tip={`${name()} ${clockTime(a)}–${clockTime(b)} · ${kind} ${hoursText(b - a)}`}
        />
      )}
    </For>
  );
  return (
    <div class="agent-hours__row">
      <span class="agent-hours__day">{name()}</span>
      <div class="agent-hours__track">
        {band("idle")}
        {band("working")}
      </div>
      <span class="agent-hours__sum">
        <strong>{hoursText(props.day.workingSecs)}</strong> {workingShare([props.day])}%
      </span>
    </div>
  );
}
