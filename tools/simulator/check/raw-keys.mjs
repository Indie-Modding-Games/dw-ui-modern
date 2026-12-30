import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "./paths.mjs";

/** A key of the texts that shows because it has no text. */
const RAW = /\b(?:game|main|ui|menu|prompt|hud|language)\.[a-z_]+(?:\.[a-z0-9_]+)*\b/;
/** Any other key is one only if the texts have it. The screens may show it in capitals. */
const KEY = /\b[a-z][a-z0-9_]*(?:\.[a-z0-9_]+)+\b/g;
const KEYS = new Set(
  Object.keys(JSON.parse(readFileSync(join(ROOT, "app/simulator/public/texts/en.json"), "utf8"))),
);

/** A key that is shown where its text should be. */
export function rawKey(shown) {
  const text = shown.toLowerCase();
  return RAW.exec(text)?.[0] ?? text.match(KEY)?.find((word) => KEYS.has(word));
}
