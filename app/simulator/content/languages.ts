import names from "./languages.json";

/** The languages of the game, whose texts are in simulator/public/texts: tools/simulator/texts.py reads the same list. */
export type Language = keyof typeof names;

/** What each language calls itself. */
export const LANGUAGES: Readonly<Record<Language, string>> = names;

export const isLanguage = (name: string | null | undefined): name is Language =>
  typeof name === "string" && Object.hasOwn(names, name);

/** The languages that the simulator itself speaks, and in which its scenes were recorded. */
export type Spoken = "en" | "es";

export const spokenFor = (language: Language): Spoken => (language === "es" ? "es" : "en");
