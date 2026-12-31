import { useHostState } from "@adoriona/orion-react";
import { useText } from "./text";

/** Texts that a skin brings, by language. It need not have them all: what it lacks is said by the game. */
export type OwnTexts = Readonly<Record<string, Readonly<Record<string, string>>>>;

/** A text of the skin, and the key of the game's that says it in the other languages. */
export interface Words {
  own: string;
  game: string;
  values?: Readonly<Record<string, string>>;
}

/** What is left of a game's text such as "Seed: {value}" without its value. */
const bare = (text: string): string => text.replace("{value}", "").replace(/[\s:：]+$/, "");

export function useWords(texts: OwnTexts, { own, game, values }: Words): string {
  const language = useHostState("host.look")?.language ?? "";
  const said = useText(game, values);
  return texts[language]?.[own] ?? bare(said);
}
