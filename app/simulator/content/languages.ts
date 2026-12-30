/** The languages whose texts are in simulator/public/texts, as languages.json lists them for tools/simulator/texts.py. */
export type Language = "en" | "es";

export const isLanguage = (name: string | null | undefined): name is Language =>
  name === "en" || name === "es";
