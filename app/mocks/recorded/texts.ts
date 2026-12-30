import { player } from "./player";
import { load } from "./state";

/** The game's texts by their key, in the player's language. */
export let texts: Readonly<Record<string, string>> = {};

export async function readTexts(): Promise<void> {
  texts = await load<Record<string, string>>(`texts/${player.language}.json`, {});
}

await readTexts();

/** As the game fills a text; its plurals here are the English ones only. */
export function filled(text: string, values: ReadonlyMap<string, string>): string {
  return text.replace(/\{(\w+)(?::([^}|]*)\|([^}]*))?\}/g, (all, name, one, other) => {
    const value = values.get(name);
    if (value === undefined) return all;
    return one === undefined ? value : value === "1" ? one : other;
  });
}
