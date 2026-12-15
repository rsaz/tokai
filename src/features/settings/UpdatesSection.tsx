import { createResource, Match, Switch } from "solid-js";
import { openUpdate, openWhatsNew } from "../../lib/takeover";
import { autoCheck, checkForUpdate, installKind, setAutoCheck, updateBusy, updateState } from "../../lib/updates";
import { Setting, SettingsSection, SwitchSetting } from "./Setting";

/** When the last check said there was nothing newer, in words. */
function checkedAgo(at: number): string {
  const minutes = Math.round((Date.now() - at) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  return `${Math.round(minutes / 60)} h ago`;
}

/** Settings → Updates: the version, a check by hand, automatic checks, and What's new. */
export default function UpdatesSection() {
  const [kind] = createResource(installKind);
  const status = () => {
    const s = updateState();
    switch (s.phase) {
      case "checking":
        return "Checking GitHub…";
      case "current":
        return `Up to date (checked ${checkedAgo(s.checkedAt)}).`;
      case "failed":
        return s.update ? `${s.update.version} could not be installed.` : "The last check could not reach GitHub.";
      case "idle":
        return autoCheck() ? "Checks shortly after launch." : "Not checked yet.";
      default:
        return `Tokai ${s.update.version} is available.`;
    }
  };

  return (
    <SettingsSection id="updates" title="Updates" find="version upgrade release about">
      <Setting
        label={`Tokai ${__APP_VERSION__}`}
        find="version check now install update"
        live
        hint={`${status()}${kind() && !kind()?.canInstall ? ` ${kind()?.note}` : ""}`}
      >
        <Switch
          fallback={
            <button
              type="button"
              class="analytics__back"
              disabled={updateState().phase === "checking"}
              onClick={() => void checkForUpdate(true)}
            >
              Check now
            </button>
          }
        >
          <Match when={"update" in updateState() || updateBusy()}>
            <button type="button" class="analytics__back" onClick={openUpdate}>
              Update…
            </button>
          </Match>
        </Switch>
      </Setting>
      <SwitchSetting
        id="auto-update-label"
        label="Check for updates automatically"
        find="auto update github"
        hint="At launch and every 6 hours, Tokai reads one small public file from GitHub. Nothing is sent, and nothing installs until you click Update."
        on={autoCheck()}
        onToggle={() => setAutoCheck(!autoCheck())}
      />
      <Setting
        label="What's new"
        find="release notes changelog tour"
        hint="The tour of this version's features, as after an update."
      >
        <button type="button" class="analytics__back" onClick={openWhatsNew}>
          Show
        </button>
      </Setting>
    </SettingsSection>
  );
}
