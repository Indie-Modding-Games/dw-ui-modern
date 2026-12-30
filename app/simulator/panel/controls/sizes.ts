import { sizeFrom, sizeText } from "../../view/words";
import { select } from "../parts";
import type { Control } from "./control";

const SIZES = ["960x720", "1280x720", "1600x720", "1920x1080", "2560x1080", "812x375", "390x844"];

export const sizes: Control = ({ view, words, change }) => {
  const now = sizeText(view.size);
  const known = now && !SIZES.includes(now) ? [now, ...SIZES] : SIZES;
  const choices = [
    { value: "", text: words.wholePage },
    ...known.map((value) => ({ value, text: value.replace("x", " × ") })),
  ];
  return select(words.size, now, choices, (value) => change({ size: sizeFrom(value) }));
};
