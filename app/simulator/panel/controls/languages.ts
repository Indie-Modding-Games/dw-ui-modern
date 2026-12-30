import type { Language } from "../../content/languages";
import { switcher } from "../parts";
import type { Control } from "./control";

const NAMES: Readonly<Record<Language, string>> = { en: "English", es: "Español" };

export const languages: Control = ({ view, words, change }) => {
  const choices = Object.entries(NAMES).map(([value, text]) => ({ value, text }));
  return switcher(words.language, view.language, choices, (value) =>
    change({ language: value as Language }),
  );
};
