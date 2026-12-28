import { useHostState } from "@adoriona/orion-react";

/** Greek drops its accents in capitals. */
const BARE: Readonly<Record<string, string>> = {
  Ά: "Α",
  Έ: "Ε",
  Ή: "Η",
  Ί: "Ι",
  Ό: "Ο",
  Ύ: "Υ",
  Ώ: "Ω",
};

/** The text in capitals, as that language writes them. */
export function capitalsOf(text: string, language: string): string {
  const capitals = (language === "tr" ? text.replaceAll("i", "İ") : text).toUpperCase();
  return capitals.replace(/[Ά-Ώ]/g, (letter) => BARE[letter] ?? letter);
}

/** The same in the language of the game. */
export function useCapitals(text: string): string {
  return capitalsOf(text, useHostState("host.look")?.language ?? "");
}
