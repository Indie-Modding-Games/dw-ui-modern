import { SCENES } from "../../scenes";
import { button, row } from "../parts";
import type { Control } from "./control";

/** To the scene before and to the next one, all around. */
export const steps: Control = ({ view, words, change }) => {
  const at = SCENES.findIndex(({ id }) => id === view.scene);
  const step = (by: number, sign: string, label: string) => {
    const { id } = SCENES.at((at + by) % SCENES.length)!;
    return button(sign, () => void change({ scene: id }), label);
  };
  return row(step(-1, "←", words.previous), step(1, "→", words.next));
};
