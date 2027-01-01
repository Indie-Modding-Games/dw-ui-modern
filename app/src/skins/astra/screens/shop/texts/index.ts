import { type OwnTexts, useWords } from "../../../../../contract/own-text";
import { filled, type TextValues } from "../../../../../contract/text";
import { en } from "./en";
import { es } from "./es";

const TEXTS: OwnTexts = { en, es };

/** The skin's words, or none in a language that it lacks: the game has no text for them. */
export const useShopText = (own: string, values: TextValues = {}): string =>
  filled(useWords(TEXTS, { own, game: "" }), values);
