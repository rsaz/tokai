/**
 * Self-check for what Share Tokai copies (issue 148). Run: `node src/lib/share.check.ts`.
 */
import { INSTALL_URL, SHARE_ITEMS } from "./share.ts";

const failures: string[] = [];
const assert = (ok: unknown, msg: string) => void (ok || failures.push(msg));

assert(INSTALL_URL === "https://rsaz.github.io/tokai/#install", "the install link is not the site's install section");
assert(SHARE_ITEMS.length === 3, "Share Tokai lost an item");
assert(new Set(SHARE_ITEMS.map((i) => i.key)).size === SHARE_ITEMS.length, "two share items share a key");
for (const item of SHARE_ITEMS) {
  assert(item.text.includes(INSTALL_URL), `${item.key} does not carry the install link`);
  assert(!/[?&](utm_|ref=)/.test(item.text), `${item.key} carries a tracking parameter`);
  assert(!/\b(windows|macos|linux)\b/i.test(item.text), `${item.key} names a system: it is shared across systems`);
}

if (failures.length) throw new Error(`share checks failed:\n${failures.join("\n")}`);
console.log("share checks passed");
