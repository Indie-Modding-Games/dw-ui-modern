import { type Language, LANGUAGES } from "../../content/languages";
import { select } from "../parts";
import type { Control } from "./control";

const CHOICES = Object.entries(LANGUAGES).map(([value, text]) => ({ value, text }));

export const languages: Control = ({ view, words, change }) =>
  select(words.language, view.language, CHOICES, (value) =>
    change({ language: value as Language }),
  );
