/** The languages whose texts are in web/public/texts, as languages.json lists them for tools/preview/web_texts.py. */
export type Language = "en" | "es";

export const isLanguage = (name: string | null | undefined): name is Language =>
  name === "en" || name === "es";
