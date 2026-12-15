import { createResource, createSignal, Show } from "solid-js";
import { consoleKeyHint, removeConsoleKey, saveConsoleKey } from "../../lib/consoleKey";
import { isBrowserPreview } from "../../lib/usage";
import { Setting, SettingsSection } from "./Setting";

/**
 * Settings → Claude Console spend: paste or remove the Admin key that lets the
 * Claude card's API row show this month's Console spend. The key never comes
 * back to the page; only its last four characters do.
 */
export default function ConsoleSpendSection() {
  const [loaded] = createResource(consoleKeyHint);
  const [hint, setHint] = createSignal<string | null | undefined>(undefined);
  const [draft, setDraft] = createSignal("");
  const [note, setNote] = createSignal("");
  const saved = () => (hint() === undefined ? (loaded() ?? null) : hint());

  async function save() {
    try {
      setHint(await saveConsoleKey(draft()));
      setDraft("");
      setNote("Saved. The API row on the Claude card fills in after the next refresh.");
    } catch (err) {
      setNote(`Could not save: ${String(err)}`);
    }
  }

  async function remove() {
    try {
      await removeConsoleKey();
      setHint(null);
      setNote("Removed. The API row shows the included credit again.");
    } catch (err) {
      setNote(`Could not remove: ${String(err)}`);
    }
  }

  return (
    <SettingsSection
      id="console"
      title="Claude Console spend"
      find="api admin key anthropic cost analytics spend billing"
      intro={
        <>
          Fills the API row on the Claude card with this month's Console spend, read from Anthropic's Cost Analytics. It
          needs an Admin API key from a Console organization (or a <code>read:analytics</code> key on Claude
          Enterprise). An Admin key can manage your whole organization: use one you can revoke. Tokai keeps it in a file
          only you can read on this computer and sends it only to Anthropic's cost endpoint.
        </>
      }
    >
      <Show
        when={saved()}
        fallback={
          <Setting
            label="Admin API key"
            labelFor="console-admin-key"
            live
            hint={note() || (isBrowserPreview ? "Saving keys needs the app." : "Not set. The API row stays a note.")}
          >
            <input
              id="console-admin-key"
              class="theme-picker__select setting__input"
              type="password"
              autocomplete="off"
              spellcheck={false}
              placeholder="sk-ant-admin…"
              value={draft()}
              onInput={(e) => setDraft(e.currentTarget.value)}
            />
            <button
              type="button"
              class="analytics__back"
              disabled={!draft().trim() || isBrowserPreview}
              onClick={() => void save()}
            >
              Save
            </button>
          </Setting>
        }
      >
        {(h) => (
          <Setting
            label="Admin API key"
            live
            hint={note() || `Saved (ending ${h()}). Spend is read at most every 15 minutes.`}
          >
            <button type="button" class="analytics__back" onClick={() => void remove()}>
              Remove
            </button>
          </Setting>
        )}
      </Show>
    </SettingsSection>
  );
}
