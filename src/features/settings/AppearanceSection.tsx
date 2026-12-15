import InfoTip from "../../components/InfoTip";
import { readability } from "../../lib/backdrop";
import { effectiveOpacity } from "../../lib/readability";
import { type Appearance, MIN_OPACITY, WHOLE_WINDOW_OPACITY } from "../../lib/theme";
import { Setting, SettingsSection, SwitchSetting } from "./Setting";
import ThemePicker from "./ThemePicker";

/** Settings → Appearance: the theme, translucency and Keep text readable. */
export default function AppearanceSection(props: {
  themeId: string;
  onThemeChange: (themeId: string) => void;
  appearance: Appearance;
  onAppearanceChange: (next: Appearance) => void;
}) {
  const a = () => props.appearance;
  const set = (patch: Partial<Appearance>) => props.onAppearanceChange({ ...a(), ...patch });
  const percent = () => Math.round(a().opacity * 100);
  const readableHint = () => {
    if (!a().readable) return "Off: Tokai uses exactly the opacity above.";
    const info = readability();
    if (!a().translucent || !info) return "Raises opacity when the desktop behind Tokai would wash the text out.";
    const now = Math.round(effectiveOpacity(a(), info.floor) * 100);
    const least = `at least ${Math.round(info.floor * 100)}% (now ${now}%)`;
    if (info.fromDesktop) return `Follows the desktop around Tokai: opacity stays ${least}.`;
    if (!info.supported)
      return `This desktop does not let Tokai see what is behind it, so opacity stays ${least}, readable on any background.`;
    return `Opacity stays ${least} until Tokai can read the desktop.`;
  };

  return (
    <SettingsSection id="appearance" title="Appearance" find="look style">
      <Setting
        label="Theme"
        find="color colour dark palette omarchy look"
        hint="Chart colors stay readable on every theme."
        stack
      >
        <ThemePicker value={props.themeId} onChange={props.onThemeChange} />
      </Setting>
      <SwitchSetting
        id="translucent-label"
        label="Translucent window"
        find="transparency transparent see-through glass blur wallpaper desktop background"
        info={
          <InfoTip
            text={
              WHOLE_WINDOW_OPACITY
                ? "See your desktop through Tokai. On Linux the window manager fades the whole window, text included, because Linux WebKit cannot draw see-through backgrounds reliably. Needs a compositing desktop (GNOME and KDE both are)."
                : "See your desktop through Tokai. Backgrounds turn see-through while text stays solid."
            }
            label="About translucency"
          />
        }
        hint={
          WHOLE_WINDOW_OPACITY
            ? "On Linux the whole window fades, text included."
            : "Backgrounds turn see-through; text stays solid."
        }
        on={a().translucent}
        onToggle={() => set({ translucent: !a().translucent })}
      />
      <Setting
        label="Opacity"
        labelFor="opacity-range"
        find="transparency transparent see-through alpha"
        hint="Lower is more see-through."
        dim={!a().translucent}
      >
        <div class="setting__range">
          <input
            id="opacity-range"
            type="range"
            min={Math.round(MIN_OPACITY * 100)}
            max="100"
            step="5"
            value={percent()}
            disabled={!a().translucent}
            onInput={(e) => set({ opacity: Number(e.currentTarget.value) / 100 })}
          />
          <span class="setting__value">{percent()}%</span>
        </div>
      </Setting>
      <SwitchSetting
        id="readable-label"
        label="Keep text readable"
        find="contrast legible accessibility opacity floor"
        hint={readableHint()}
        live
        on={a().readable}
        dim={!a().translucent}
        onToggle={() => set({ readable: !a().readable })}
      />
    </SettingsSection>
  );
}
