import { createSignal, Show } from "solid-js";
import { type AlertSettings, type PushChannel, sendTestPush } from "../../lib/alerts";
import { isBrowserPreview } from "../../lib/usage";
import { Setting, SettingsGroup, SwitchSetting } from "./Setting";

type Text = "ntfyServer" | "ntfyTopic" | "ntfyToken" | "telegramBotToken" | "telegramChatId";

/** Settings → Notifications → On your phone: ntfy and Telegram, each with its fields and a test. */
export default function PhoneChannels(props: {
  settings: AlertSettings;
  update: (patch: Partial<AlertSettings>) => Promise<void>;
  /** Resolves once the last save is done: a field saves when it loses focus, which is the test click. */
  saved: () => Promise<unknown>;
  dim: boolean;
}) {
  const [notes, setNotes] = createSignal<Record<PushChannel, string>>({ ntfy: "", telegram: "" });

  async function test(channel: PushChannel) {
    const say = (text: string) => setNotes((n) => ({ ...n, [channel]: text }));
    say("Sending…");
    try {
      await props.saved();
      await sendTestPush(channel);
      say(isBrowserPreview ? "Preview only: the app sends a real message." : "Sent. Check your phone.");
    } catch (err) {
      say(`Could not send: ${String(err)}`);
    }
  }

  const field = (key: Text, id: string, label: string, hint: string, secret = false, placeholder = "") => (
    <Setting label={label} labelFor={id} hint={hint}>
      <input
        id={id}
        class="theme-picker__select setting__input"
        type={secret ? "password" : "text"}
        autocomplete="off"
        spellcheck={false}
        placeholder={placeholder}
        value={props.settings[key] ?? ""}
        onChange={(e) => void props.update({ [key]: e.currentTarget.value.trim() })}
      />
    </Setting>
  );

  const testRow = (channel: PushChannel, label: string) => (
    <Setting label={`Test ${label}`} hint={notes()[channel] || "Sends one message with the saved settings."} live>
      <button type="button" class="analytics__back" onClick={() => void test(channel)}>
        Send to {label}
      </button>
    </Setting>
  );

  return (
    <SettingsGroup title="On your phone" find="push mobile phone message" dim={props.dim}>
      <SwitchSetting
        id="alerts-ntfy"
        label="ntfy"
        find="topic server access token"
        hint="Every alert also goes to an ntfy topic. Install the ntfy app and subscribe to a topic name only you know: anyone with the name can read it."
        on={props.settings.ntfyEnabled}
        onToggle={() => void props.update({ ntfyEnabled: !props.settings.ntfyEnabled })}
      />
      <Show when={props.settings.ntfyEnabled}>
        {field("ntfyTopic", "alerts-ntfy-topic", "Topic", "1-64 letters, digits, - or _.", false, "my-tokai-alerts")}
        {field(
          "ntfyServer",
          "alerts-ntfy-server",
          "Server",
          "ntfy.sh, or your own server (https).",
          false,
          "https://ntfy.sh",
        )}
        {field("ntfyToken", "alerts-ntfy-token", "Access token", "Only for a protected topic. Optional.", true)}
        {testRow("ntfy", "ntfy")}
      </Show>
      <SwitchSetting
        id="alerts-telegram"
        label="Telegram"
        find="bot token chat id botfather"
        hint="Every alert also goes to a Telegram chat through your own bot. Create one with @BotFather and send it a message first."
        on={props.settings.telegramEnabled}
        onToggle={() => void props.update({ telegramEnabled: !props.settings.telegramEnabled })}
      />
      <Show when={props.settings.telegramEnabled}>
        {field(
          "telegramBotToken",
          "alerts-telegram-token",
          "Bot token",
          "From @BotFather. Saved only on this computer.",
          true,
        )}
        {field(
          "telegramChatId",
          "alerts-telegram-chat",
          "Chat id",
          "Your numeric chat id, such as 123456789.",
          false,
          "123456789",
        )}
        {testRow("telegram", "Telegram")}
      </Show>
    </SettingsGroup>
  );
}
