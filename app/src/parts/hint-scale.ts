import type { CSSProperties } from "react";
import { useControls } from "../contract/game";
import { type PerSkin, useSkin } from "../skins/use-skin";
import { textWidth } from "./text-width";

/** What a row of hints is made of, in dp: its letters, its keys and the spaces. */
interface HintSizes {
  letters: number;
  /** The least a key takes, what it has around its name, and the space after it. */
  key: number;
  around: number;
  afterKey: number;
  between: number;
}

const SIZES: PerSkin<HintSizes> = {
  pixel: { letters: 26, key: 40, around: 22, afterKey: 8, between: 24 },
  astra: { letters: 26, key: 48, around: 24, afterKey: 3, between: 12 },
};

export interface HintRow {
  /** The actions whose keys it shows, and how many arrow keys besides. */
  actions: readonly string[];
  arrows?: number;
  texts: readonly string[];
}

/** Draws a row of hints narrower when its keys and texts do not fit `room`. */
export function useHintScale(
  { actions, arrows = 0, texts }: HintRow,
  room: number,
  held: "left" | "right",
): CSSProperties | undefined {
  const { letters, key, around, afterKey, between } = useSkin(SIZES);
  const wide = (text: string) => textWidth(text, "small") * letters;
  const keys = useControls(actions).map(({ label }) => Math.max(key, wide(label) + around));
  const all = [...keys, ...Array<number>(arrows).fill(key)].map((width) => width + afterKey);
  const width =
    [...all, ...texts.map(wide)].reduce((sum, part) => sum + part, 0) +
    between * (texts.length - 1);
  if (width <= room) return undefined;
  return { width, transform: `scale(${room / width}, 1)`, transformOrigin: `${held} center` };
}
