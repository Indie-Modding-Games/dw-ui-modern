import { type OwnTexts, useWords } from "../../../../../../contract/own-text";
import { filled, type TextValues } from "../../../../../../contract/text";
import { en } from "./en";
import { es } from "./es";

const TEXTS: OwnTexts = { en, es };

/** The skin's words, or the text `game` of the game in a language that lacks them. */
export const useTreeText = (own: string, game = "", values: TextValues = {}): string =>
  filled(useWords(TEXTS, { own, game }), values);
