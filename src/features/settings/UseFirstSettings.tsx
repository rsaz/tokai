import { createSignal } from "solid-js";
import { readUseFirst, storeUseFirst, type UseFirstPrefs } from "../../lib/useFirstPrefs";
import { SwitchSetting } from "./Setting";

/** Settings → Layout: the All tab's "Use … now" line, and whether its cards follow it. */
export default function UseFirstSettings() {
  const [prefs, setPrefs] = createSignal<UseFirstPrefs>(readUseFirst());
  const flip = (key: keyof UseFirstPrefs) => {
    const next = { ...prefs(), [key]: !prefs()[key] };
    setPrefs(next);
    storeUseFirst(next);
  };
  return (
    <>
      <SwitchSetting
        id="use-first-hint"
        label="Suggest which tool to use now"
        find="all tab use first next recommend"
        hint="On the All tab: the tool to use now (room left, soonest reset first) and the one to use next."
        on={prefs().hint}
        onToggle={() => flip("hint")}
      />
      <SwitchSetting
        id="use-first-sort"
        label="Sort All by that order"
        find="all tab order sort"
        hint="Put the tool to use now at the top of the All tab. Tabs keep their order."
        on={prefs().sort}
        dim={!prefs().hint}
        onToggle={() => flip("sort")}
      />
    </>
  );
}
