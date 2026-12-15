import { createResource, createSignal, For, type JSX, Show } from "solid-js";
import { type AlertSettings, getAlertSettings, sendTestNotification, setAlertSettings } from "../../lib/alerts";
import { latestSave } from "../../lib/latestSave";
import { isBrowserPreview } from "../../lib/usage";
import PhoneChannels from "./PhoneChannels";
import { Setting, SettingsGroup, SettingsSection, SwitchSetting } from "./Setting";

const THRESHOLDS = [50, 60, 70, 75, 80, 85, 90, 95];
const LEADS = [
  { mins: 60, label: "1 hour" },
  { mins: 360, label: "6 hours" },
  { mins: 1440, label: "1 day" },
  { mins: 4320, label: "3 days" },
  { mins: 10080, label: "7 days" },
];

const FEED_LEADS = [
  { mins: 15, label: "15 minutes" },
  { mins: 30, label: "30 minutes" },
  { mins: 60, label: "1 hour" },
  { mins: 180, label: "3 hours" },
  { mins: 1440, label: "1 day" },
];

type Toggle =
  | "limitAlerts"
  | "windowReset"
  | "newBankedReset"
  | "expiryReminder"
  | "sessionSpike"
  | "feedAnnouncements"
  | "feedUpcoming";

/**
 * Settings → Notifications: the master switch first, then each kind of alert under
 * its heading (limits, limit resets, vendor announcements), the phone channels and
 * a test. Rust decides the alerts (`alerts.rs`); this reads and saves the settings.
 */
export default function NotificationsSection() {
  const [loaded] = createResource(getAlertSettings);
  const [override, setOverride] = createSignal<AlertSettings | null>(null);
  const [note, setNote] = createSignal("");
  let saving: Promise<unknown> = Promise.resolve();
  const settings = () => override() ?? loaded();

  // Saves in order; a failed save shows what is really saved again.
  const save = latestSave(setAlertSettings, setOverride, (err) => setNote(`Could not save: ${String(err)}`));

  async function update(patch: Partial<AlertSettings>) {
    const current = settings();
    if (!current) return;
    saving = save({ ...current, ...patch }, current);
    await saving;
  }

  async function test() {
    setNote("");
    try {
      await sendTestNotification();
      setNote(
        isBrowserPreview ? "Preview only: the app sends a real notification." : "Sent. Check your notifications.",
      );
    } catch (err) {
      setNote(`Could not send: ${String(err)}`);
    }
  }

  return (
    <SettingsSection id="notifications" title="Notifications" find="alerts alert notify warn">
      <Show when={settings()}>
        {(s) => {
          const off = () => !s().enabled;
          const toggle = (key: Toggle, id: string, label: string, hint: string, find = "") => (
            <SwitchSetting
              id={id}
              label={label}
              find={find}
              hint={hint}
              on={s()[key]}
              onToggle={() => void update({ [key]: !s()[key] })}
            />
          );
          const choice = (
            id: string,
            label: string,
            hint: string,
            dim: () => boolean,
            value: () => number,
            options: () => JSX.Element,
            pick: (n: number) => void,
          ) => (
            <Setting label={label} labelFor={id} hint={hint} dim={dim()}>
              <select
                id={id}
                class="theme-picker__select"
                disabled={dim()}
                value={String(value())}
                onChange={(e) => pick(Number(e.currentTarget.value))}
              >
                {options()}
              </select>
            </Setting>
          );
          return (
            <>
              <SwitchSetting
                id="alerts-master"
                label="Desktop notifications"
                find="enable turn on master"
                hint="Off by default. Alerts are checked on every refresh, also while Tokai sits in the tray. Nothing about you is sent over the network unless you switch on a phone channel below."
                on={s().enabled}
                onToggle={() => void update({ enabled: !s().enabled })}
              />

              <SettingsGroup title="Limits" dim={off()}>
                {toggle(
                  "limitAlerts",
                  "alerts-limit",
                  "Limit alerts",
                  "Once per limit and window, at the level below and again at 100%.",
                  "threshold percent full",
                )}
                {choice(
                  "alerts-threshold",
                  "Alert at",
                  "Used share of a limit. Bars turn amber at 50% and red at 80%, so 80% alerts as a bar turns red.",
                  () => !s().limitAlerts,
                  () => s().thresholdPercent,
                  () => (
                    <For
                      each={
                        THRESHOLDS.includes(s().thresholdPercent)
                          ? THRESHOLDS
                          : [...THRESHOLDS, s().thresholdPercent].sort((a, b) => a - b)
                      }
                    >
                      {(t) => <option value={t}>{t}%</option>}
                    </For>
                  ),
                  (n) => void update({ thresholdPercent: n }),
                )}
                {toggle(
                  "sessionSpike",
                  "alerts-spike",
                  "Burn spike",
                  "One session burns a weekly limit at more than twice the pace that lasts to the reset. Like the tray rings, it watches pace, not how full a limit is. Reads the token history on each refresh.",
                  "fast pace session",
                )}
              </SettingsGroup>

              <SettingsGroup title="Limit resets" find="banked reset" dim={off()}>
                {toggle("windowReset", "alerts-window", "Window reset", "A limit that was high starts a new window.")}
                {toggle(
                  "newBankedReset",
                  "alerts-new",
                  "New limit reset",
                  "A limit reset you can spend becomes available.",
                )}
                {toggle(
                  "expiryReminder",
                  "alerts-expiry",
                  "Limit reset expiring",
                  "One reminder before an unused limit reset expires.",
                )}
                {choice(
                  "alerts-lead",
                  "Remind me",
                  "How long before it expires.",
                  () => !s().expiryReminder,
                  () => s().expiryLeadMins,
                  () => (
                    <For each={LEADS}>{(l) => <option value={l.mins}>{l.label}</option>}</For>
                  ),
                  (n) => void update({ expiryLeadMins: n }),
                )}
              </SettingsGroup>

              <SettingsGroup title="Vendor announcements" find="agentresets feed public" dim={off()}>
                {toggle(
                  "feedAnnouncements",
                  "alerts-feed-new",
                  "Reset announced",
                  "A vendor announces a reset for everyone (Claude, Codex). Reads the public feed at agentresets.com every 5 minutes. It sends nothing about you.",
                )}
                {toggle(
                  "feedUpcoming",
                  "alerts-feed-soon",
                  "Announced reset soon",
                  "A reset the vendor scheduled is about to happen. Same public feed.",
                )}
                {choice(
                  "alerts-feed-lead",
                  "Warn me",
                  "How long before the announced reset.",
                  () => !s().feedUpcoming,
                  () => s().feedLeadMins,
                  () => (
                    <For each={FEED_LEADS}>{(l) => <option value={l.mins}>{l.label}</option>}</For>
                  ),
                  (n) => void update({ feedLeadMins: n }),
                )}
              </SettingsGroup>

              <PhoneChannels settings={s()} update={update} saved={() => saving} dim={off()} />

              <SettingsGroup title="Try it">
                <Setting
                  label="Test"
                  find="send try preview"
                  hint={note() || "See how an alert looks on your desktop."}
                >
                  <button type="button" class="analytics__back" onClick={() => void test()}>
                    Send test notification
                  </button>
                </Setting>
              </SettingsGroup>
            </>
          );
        }}
      </Show>
    </SettingsSection>
  );
}
