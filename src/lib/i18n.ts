/**
 * The text Tokai shows, from `src/locales/<language>.json` (issue 169). One flat file per
 * language, `"area.name": "text with {values}"`; English is the complete one and names the keys,
 * so a wrong key fails the typecheck and `scripts/locales.test.mjs` checks the rest.
 *
 * Call `t` where the text is drawn, never in a constant at the top of a file: those are worked
 * out once, before a language is chosen.
 */

import en from "../locales/en.json" with { type: "json" };

export type TextKey = keyof typeof en;

/** The text for `key` with its `{values}` filled in. */
export function t(key: TextKey, values: Record<string, string | number> = {}): string {
  return en[key].replace(/\{(\w+)\}/g, (whole, name: string) => String(values[name] ?? whole));
}

/** The text before and after one `{value}`, for a value drawn in its own element ("Use **Codex** now"). */
export function tAround(key: TextKey, value: string): [before: string, after: string] {
  const [before = "", after = ""] = en[key].split(`{${value}}`);
  return [before, after];
}

const LABELS = new Map<string, TextKey>(
  (Object.keys(en) as TextKey[]).filter((key) => key.startsWith("label.")).map((key) => [en[key], key]),
);

/**
 * A limit, value row or account type for the screen. Tokai's own code knows them by their English
 * name (Rust sends it, rows and saved files are matched by it), so only what is drawn goes
 * through here. A name that is not in the file (a model's) stays as it is.
 */
export function labelText(label: string): string {
  const key = LABELS.get(label);
  if (key) return t(key);
  const model = /^(.+) weekly$/.exec(label)?.[1];
  return model ? t("limit.weeklyOf", { model }) : label;
}
