import { type OwnTexts, useWords } from "../../../../../contract/own-text";
import { en } from "./en";
import { es } from "./es";

const TEXTS: OwnTexts = { en, es };

/** The skin's words, or the text `game` of the game in a language that lacks them. */
export const useModeText = (own: string, game = ""): string => useWords(TEXTS, { own, game });
