import { createSignal, For, useContext } from "solid-js";
import {
  CARD_VIEWS,
  type CardId,
  cardTitle,
  defaultLayout,
  LANES,
  type Lane,
  type Layout,
  moveCard,
  nudgeCard,
  viewName,
} from "../../lib/layout";
import type { AnalyticsSection } from "../../lib/types";
import { QueryContext, Setting, SettingsSection } from "./Setting";
import UseFirstSettings from "./UseFirstSettings";

/**
 * Settings → Layout: the All tab's order and where each Analytics card sits. The
 * quick way is Edit layout above the cards; this list also works from the
 * keyboard. It stays folded until opened, or until a search names a card.
 */
export default function LayoutSection(props: { layout: Layout; onLayoutChange: (next: Layout) => void }) {
  const words = useContext(QueryContext);
  const [open, setOpen] = createSignal(false);
  /** Every card, view by view and lane by lane, as it shows. */
  const rows = () =>
    CARD_VIEWS.flatMap(({ id: view }) =>
      LANES.flatMap(({ id: lane }) =>
        props.layout[view][lane].map((card, index, lane_) => ({
          card,
          view,
          lane,
          first: index === 0,
          last: index === lane_.length - 1,
        })),
      ),
    );
  const move = (card: CardId, view: AnalyticsSection, lane: Lane) =>
    props.onLayoutChange(moveCard(props.layout, card, { view, lane }));

  return (
    <SettingsSection id="layout" title="Layout" find="panel order arrange">
      <UseFirstSettings />
      <Setting
        label="Analytics cards"
        find={`move arrange drag edit layout lane view ${rows()
          .map((row) => cardTitle(row.card))
          .join(" ")}`}
        hint="Put each card in any view, above, beside or below the others. Edit layout in Analytics does the same by dragging."
        stack
      >
        <details
          class="settings-more"
          open={open() || words().length > 0}
          onToggle={(e) => words().length === 0 && setOpen(e.currentTarget.open)}
        >
          <summary class="settings-more__summary">Arrange {rows().length} cards</summary>
          <div class="settings-more__tools">
            <button
              type="button"
              class="layout__reset"
              onClick={() => props.onLayoutChange(defaultLayout())}
              title="Put every card back where Tokai first had it"
            >
              Reset to default
            </button>
          </div>
          <ul class="layout__cards">
            <For each={rows()}>
              {(row) => (
                <li class="layout__card" data-card={row.card}>
                  <span class="layout__name">{cardTitle(row.card)}</span>
                  <select
                    class="theme-picker__select layout__select"
                    aria-label={`${cardTitle(row.card)} view`}
                    value={row.view}
                    onChange={(e) => move(row.card, e.currentTarget.value as AnalyticsSection, row.lane)}
                  >
                    <For each={CARD_VIEWS}>{(view) => <option value={view.id}>{viewName(view.id)}</option>}</For>
                  </select>
                  <select
                    class="theme-picker__select layout__select"
                    aria-label={`${cardTitle(row.card)} place`}
                    value={row.lane}
                    onChange={(e) => move(row.card, row.view, e.currentTarget.value as Lane)}
                  >
                    <For each={LANES}>{(lane) => <option value={lane.id}>{lane.label}</option>}</For>
                  </select>
                  <button
                    type="button"
                    class="layout__nudge"
                    aria-label={`Move ${cardTitle(row.card)} up`}
                    disabled={row.first}
                    onClick={() => props.onLayoutChange(nudgeCard(props.layout, row.card, -1))}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    class="layout__nudge"
                    aria-label={`Move ${cardTitle(row.card)} down`}
                    disabled={row.last}
                    onClick={() => props.onLayoutChange(nudgeCard(props.layout, row.card, 1))}
                  >
                    ↓
                  </button>
                </li>
              )}
            </For>
          </ul>
        </details>
      </Setting>
    </SettingsSection>
  );
}
