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

/** The text in capitals, as its language writes them. */
export function useCapitals(text: string): string {
  const turkish = useHostState("host.look")?.language === "tr";
  const capitals = (turkish ? text.replaceAll("i", "İ") : text).toUpperCase();
  return capitals.replace(/[Ά-Ώ]/g, (letter) => BARE[letter] ?? letter);
}
