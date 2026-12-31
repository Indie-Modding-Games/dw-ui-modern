import { type OwnTexts, useWords, type Words } from "../../../../../contract/own-text";
import { en } from "./en";
import { es } from "./es";

const TEXTS: OwnTexts = { en, es };

export const useNewGameText = (words: Words): string => useWords(TEXTS, words);
