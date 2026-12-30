import type { SkinId } from "../../../src/skins/ids";
import { SKINS } from "../../../src/skins/skins";
import { switcher } from "../parts";
import type { Control } from "./control";

export const skins: Control = ({ view, words, change }) => {
  const choices = SKINS.map(({ id, name }) => ({ value: id, text: name }));
  return switcher(words.skin, view.skin, choices, (value) => change({ skin: value as SkinId }));
};
