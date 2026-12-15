import { For } from "solid-js";
import { storeTrayPrefs, trayPrefs } from "../../lib/trayIcons";
import { PLACE } from "./EssentialsSection";
import { Setting, SettingsSection, SwitchSetting } from "./Setting";
import { iconOn } from "./trayStore";

const TOOLS = [
  { id: "claude", label: "Claude" },
  { id: "codex", label: "Codex" },
  { id: "cursor", label: "Cursor" },
  { id: "opencode", label: "OpenCode" },
  { id: "agy", label: "Antigravity" },
];

/**
 * Settings → Tray rings: a usage ring per tool in place of the Tokai icon, and which
 * tools get one. Rings need the icon, which is in Essentials.
 */
export default function TrayRingsSection() {
  const shown = (id: string) => !trayPrefs().hidden.includes(id);
  const flip = (id: string) => {
    const { hidden } = trayPrefs();
    storeTrayPrefs({ ...trayPrefs(), hidden: shown(id) ? [...hidden, id] : hidden.filter((h) => h !== id) });
  };

  return (
    <SettingsSection id="rings" title="Tray rings" find="tray menu bar icon ring">
      <SwitchSetting
        id="tray-rings"
        label="A ring per tool"
        find="usage ring color pace green amber red notch badge"
        hint={
          iconOn()
            ? `Each tool gets its own ${PLACE} icon: its weekly (or monthly) use as a ring colored by how fast it burns: green on an even pace, amber more than 10 points ahead, red at twice the even pace once half is used. The panel's bars show how full a limit is instead, so late in a week a ring on pace can stay green while its bar is red. A white mark shows where today's even share ends. A red ! means a limit that stops the tool is spent. Off: one Tokai icon.`
            : `Rings replace the ${PLACE} icon: turn on Show Tokai in the ${PLACE} under Essentials first.`
        }
        on={trayPrefs().rings}
        dim={!iconOn()}
        onToggle={() => storeTrayPrefs({ ...trayPrefs(), rings: !trayPrefs().rings })}
      />
      <Setting
        label="Tools with a ring"
        find="claude codex cursor opencode antigravity hide"
        hint="A tool shows its ring once it is set up. Click one to leave it out."
        dim={!iconOn() || !trayPrefs().rings}
        stack
      >
        <fieldset class="settings-chips" aria-label="Tools with a ring">
          <For each={TOOLS}>
            {(tool) => (
              <button
                type="button"
                class="settings-chip"
                aria-pressed={shown(tool.id)}
                disabled={!iconOn() || !trayPrefs().rings}
                onClick={() => flip(tool.id)}
              >
                <span class="settings-chip__check" aria-hidden="true">
                  {shown(tool.id) ? "✓" : ""}
                </span>
                {tool.label}
              </button>
            )}
          </For>
        </fieldset>
      </Setting>
    </SettingsSection>
  );
}
