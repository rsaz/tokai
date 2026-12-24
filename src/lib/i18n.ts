/**
 * The text Tokai shows, from `src/locales/<language>.json` (issue 169). One flat file per
 * language, `"area.name": "text with {values}"`; English is the complete one and names the keys,
 * so a wrong key fails the typecheck and `scripts/locales.test.mjs` checks the rest.
 *
 * Call `t` where the text is drawn, never in a constant at the top of a file: those are worked
 * out once, before a language is chosen.
 */

import en from "../locales/en.json" with { type: "json" };
import es from "../locales/es.json" with { type: "json" };
import ptBR from "../locales/pt-BR.json" with { type: "json" };
import { type Language, language } from "./language.ts";

export type TextKey = keyof typeof en;

/** A text a language lacks shows in English. */
const TEXTS: Record<Language, Partial<Record<TextKey, string>>> = { en, "pt-BR": ptBR, es };

const text = (key: TextKey): string => TEXTS[language()][key] ?? en[key];

/** The text for `key` with its `{values}` filled in. */
export function t(key: TextKey, values: Record<string, string | number> = {}): string {
  return text(key).replace(/\{(\w+)\}/g, (whole, name: string) => String(values[name] ?? whole));
}

/** The text before and after one `{value}`, for a value drawn in its own element ("Use **Codex** now"). */
export function tAround(key: TextKey, value: string): [before: string, after: string] {
  const [before = "", after = ""] = text(key).split(`{${value}}`);
  return [before, after];
}

/** What a `{value}` may be when a text is recognized: a count is only digits, so other text cannot pass for one. */
const valuePattern = (name: string) => (name === "count" ? "(?<count>\\d+)" : `(?<${name}>.+)`);

/** English texts as patterns, the longest first: "… spent this month" before "… this month". */
function patterns(prefix: string): { key: TextKey; pattern: RegExp }[] {
  return (Object.keys(en) as TextKey[])
    .filter((key) => key.startsWith(prefix))
    .sort((a, b) => en[b].length - en[a].length)
    .map((key) => {
      const literal = en[key].replace(/[.*+?^$()|[\]\\]/g, "\\$&");
      const source = literal.replace(/\{(\w+)\}/g, (_, name: string) => valuePattern(name));
      return { key, pattern: new RegExp(`^${source}$`) };
    });
}

/**
 * Rust writes limit names, row values and notes in English. Rows, saved figures and `tokai --json` keep
 * them so and are matched by them; these three recognize the English and write it in the chosen
 * language, only where it is drawn. What is not in the file (a model's name, "$12.40 / $50.00")
 * stays as it is.
 */
function recognize(texts: ReturnType<typeof patterns>, english: string): string {
  for (const { key, pattern } of texts) {
    const match = pattern.exec(english);
    if (match) return t(key, match.groups);
  }
  return english;
}

const LABELS = patterns("label.");
const DETAILS = patterns("detail.");
const WHYS = patterns("why.");

/** A limit, value row or account type: "Weekly limit", "Fable weekly", "Team". */
export const labelText = (label: string): string => recognize(LABELS, label);

/** A row's value: "1 · expires in 24d 6h", "$41.20 this month". */
export const detailText = (detail: string): string => recognize(DETAILS, detail);

/** Why a tool has no figures: a setup step, an expired sign-in, no connection. Raw system errors stay as they are. */
export function whyText(note: string): string {
  const rest = /^Claude usage is not available\. (.+)$/.exec(note)?.[1];
  return rest ? t("why.claudeUnavailable", { reason: whyText(rest) }) : recognize(WHYS, note);
}
