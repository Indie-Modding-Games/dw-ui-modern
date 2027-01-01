import { cutFrom, cutText } from "../../view/words";
import { make } from "../parts";
import type { Control } from "./control";

export const cut: Control = ({ view, words, change }) => {
  const field = make("input", {
    value: cutText(view.cut),
    onchange: () => change({ cut: cutFrom(field.value) }),
  });
  return make("label", {}, words.cut, field);
};
