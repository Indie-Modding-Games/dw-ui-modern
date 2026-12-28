import { type Control, useControls } from "../../contract/game";
import { useTouch } from "../../contract/touch";
import { useRoom } from "../../contract/safe-area";
import { isShortened } from "../../parts/FlatKey";
import { capOf, isFace } from "../../parts/key-art";
import { STAGE } from "../../parts/Stage";
import { textWidth } from "../../parts/text-width";
import { type PerSkin, useSkin } from "../../skins/use-skin";

export interface FootHint {
  action: string;
  text: string;
}

interface Foot {
  levels: readonly string[];
  hints: readonly FootHint[];
  /** The action of each tool, or "" for one that shows no key. */
  tools: readonly string[];
}

/** The measures of world-map.css: the first ones in dp, the others in letters. */
const ROW = { sides: 24, gap: 12 };
const LOOKS: PerSkin<{ letters: number; border: number }> = {
  pixel: { letters: 16, border: 24 },
  astra: { letters: 17, border: 2 },
};
const LEVEL = { sides: 1.2, after: 0.15 };
const HINTS = { sides: 0.7, after: 1.2 };
const TOOL = { sides: 0.66, before: 0.15, icon: 1.25, key: 0.35 };
const KEY = { least: 1.75, sides: 0.7, after: 0.45, sign: 1 };

/** How wide a key is; its sign and its name are in one line. */
function keyWidth(control: Control): number {
  if (isFace(control)) return KEY.least;
  const { text, sign } = isShortened(control) ? capOf(control) : { text: control.label, sign: "" };
  return Math.max(KEY.least, textWidth(text) + (sign ? KEY.sign : 0) + KEY.sides);
}

const total = (widths: readonly number[]) => widths.reduce((sum, width) => sum + width, 0);

/** The size of the letters that makes the three boxes fit in one row; undefined when they do already. */
export function useFootLetters({ levels, hints, tools }: Foot): number | undefined {
  const touch = useTouch();
  const { width, height } = useRoom(STAGE);
  const look = useSkin(LOOKS);
  const controls = useControls([...hints.map(({ action }) => action), ...tools]);
  if (touch || height > width) return undefined;
  const keyOf = (at: number): number => (controls[at] ? keyWidth(controls[at]) : 0);
  const toolOf = (action: string, at: number): number =>
    TOOL.before + TOOL.sides + TOOL.icon + (action ? TOOL.key + keyOf(hints.length + at) : 0);
  const letters =
    total(levels.map((name) => textWidth(name) + LEVEL.sides + LEVEL.after)) +
    HINTS.sides -
    HINTS.after +
    total(hints.map(({ text }, at) => keyOf(at) + KEY.after + textWidth(text) + HINTS.after)) +
    total(tools.map(toolOf));
  const boxes = [levels, hints, tools].length;
  const room = width - 2 * ROW.sides - (boxes - 1) * ROW.gap - 2 * boxes * look.border;
  const size = room / letters;
  return size < look.letters ? Math.floor(size * 100) / 100 : undefined;
}
