import { type Pad, PADS } from "../../view/view";
import { select } from "../parts";
import type { Control } from "./control";

export const pads: Control = ({ view, words, change }) => {
  const choices = [
    { value: "", text: words.keyboard },
    ...PADS.map((value) => ({ value, text: words[value] })),
  ];
  return select(words.controls, view.pad, choices, (value) => change({ pad: value as Pad }));
};
