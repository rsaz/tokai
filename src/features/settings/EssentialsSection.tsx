import { For, Show } from "solid-js";
import { LanguageSelect } from "../../components/LanguagePicker";
import { START_VIEWS, type StartView, startView, storeStartView } from "../../lib/layout";
import { isBrowserPreview } from "../../lib/usage";
import { Setting, SettingsSection, SwitchSetting } from "./Setting";
import { iconOn, toggleStartAtLogin, toggleTrayIcon, trayNote, traySettings } from "./trayStore";

const MAC = /Mac/i.test(navigator.userAgent);
/** "tray", or "menu bar" on macOS. */
export const PLACE = MAC ? "menu bar" : "tray";

type RefreshOption = { ms: number; label: string };

/**
 * Settings → Essentials: what most people set once, first. Start at login, the
 * tray / menu-bar icon (issue #41), how often usage is read, and the view Tokai
 * opens on.
 */
export default function EssentialsSection(props: {
  refreshMs: number;
  refreshOptions: readonly RefreshOption[];
  onRefreshInterval: (ms: number) => void;
}) {
  const s = traySettings;
  const locked = () => !s() || isBrowserPreview;
  const iconHint = () => {
    if (!iconOn()) {
      return `Off: no ${PLACE} icon. Clicking away minimizes the panel, the X quits, and the shortcut still opens it.`;
    }
    if (s() && !s()?.trayAvailable) {
      return "This desktop has no tray right now (on GNOME, turn on the AppIndicator extension). Until then Tokai minimizes instead.";
    }
    return `Clicking away or the X hides Tokai to its ${PLACE} icon.`;
  };

  return (
    <SettingsSection id="essentials" title="Essentials" find="general startup basics">
      <SwitchSetting
        id="start-at-login"
        label="Start at login"
        find="autostart boot launch startup open when computer starts"
        hint={
          iconOn() && s()?.trayAvailable
            ? `Starts quietly in the ${PLACE} when you log in.`
            : "Opens the panel when you log in."
        }
        on={s()?.startAtLogin ?? false}
        locked={locked()}
        onToggle={toggleStartAtLogin}
      />
      <SwitchSetting
        id="tray-icon"
        label={`Show Tokai in the ${PLACE}`}
        find="tray menu bar icon system tray hide minimize close"
        hint={iconHint()}
        on={iconOn()}
        locked={locked()}
        onToggle={toggleTrayIcon}
      />
      <Setting
        label="Language"
        labelFor="language"
        find="language idioma português portugues español espanol translation english"
        hint="Tool names, models and commands stay as they are."
      >
        <LanguageSelect id="language" />
      </Setting>
      <Setting
        label="Read usage every"
        labelFor="refresh-every"
        find="refresh interval sync poll update minutes frequency token history"
        hint="Limits for all tools. Claude's live usage is read at most every 3 minutes, whatever this says. Token history is read when Analytics opens, then every 5 minutes while it stays open."
      >
        <select
          id="refresh-every"
          class="theme-picker__select"
          value={String(props.refreshMs)}
          onChange={(e) => props.onRefreshInterval(Number(e.currentTarget.value))}
        >
          <For each={props.refreshOptions}>{(o) => <option value={o.ms}>{o.label}</option>}</For>
        </select>
      </Setting>
      <Setting
        label="Open on"
        labelFor="start-view"
        find="start view default tab home pin launch"
        hint="The view Tokai shows when it starts. You can also pin a view in the Analytics sidebar."
      >
        <select
          id="start-view"
          class="theme-picker__select layout__select"
          value={startView()}
          onChange={(e) => storeStartView(e.currentTarget.value as StartView)}
        >
          <For each={["Panel", "Analytics"] as const}>
            {(group) => (
              <optgroup label={group}>
                <For each={START_VIEWS.filter((view) => view.group === group)}>
                  {(view) => <option value={view.id}>{view.label}</option>}
                </For>
              </optgroup>
            )}
          </For>
        </select>
      </Setting>
      <Show when={trayNote()}>
        <p class="setting__hint" role="status">
          {trayNote()}
        </p>
      </Show>
    </SettingsSection>
  );
}
