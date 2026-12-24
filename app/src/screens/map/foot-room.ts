import { useHostState } from "@adoriona/orion-react";
import { type Control, useControl, useControls } from "../../contract/game";
import { useRoom } from "../../contract/safe-area";
import { arrowOf } from "../../parts/key-art";
import { isDrawn } from "../../parts/SmallKey";
import { STAGE } from "../../parts/Stage";
import { boldWidth, textWidth } from "../../parts/text-width";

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

/** How tall a drawn button is, in letters. */
export const KEY_ART = 1.7;
/** The points of a drawn button with a short sign. */
const ART = { width: 16, height: 12 };
/** The measures of world-map.css: the first ones in dp, the others in letters. */
const ROW = { letters: 14, sides: 24, gap: 12, border: 1 };
const LEVEL = { sides: 1.2, after: 0.15 };
const HINTS = { sides: 0.7, after: 1.2 };
const TOOL = { sides: 0.66, before: 0.15, icon: 1.25, key: 0.35 };
const KEY = { least: 1.75, sides: 0.7, after: 0.45, art: (KEY_ART * ART.width) / ART.height };

const drawnHere = (control: Control, device: string | undefined): boolean =>
  device === "gamepad" && isDrawn(control) && arrowOf(control) === "";

/** Whether the foot of the map draws the button of `action` in place of its name. */
export function useIsDrawnHere(action: string): boolean {
  const device = useHostState("host.device");
  return drawnHere(useControl(action), device);
}

const total = (widths: readonly number[]) => widths.reduce((sum, width) => sum + width, 0);

/** The size of the letters that makes the three boxes fit in one row; undefined when they do already. */
export function useFootLetters({ levels, hints, tools }: Foot): number | undefined {
  const device = useHostState("host.device");
  const { width, height } = useRoom(STAGE);
  const controls = useControls([...hints.map(({ action }) => action), ...tools]);
  if (device === "touch" || height > width) return undefined;
  const keyOf = (at: number): number => {
    const control = controls[at];
    if (!control) return 0;
    if (drawnHere(control, device)) return KEY.art;
    return Math.max(KEY.least, boldWidth(control.label) + KEY.sides);
  };
  const toolOf = (action: string, at: number): number =>
    TOOL.before + TOOL.sides + TOOL.icon + (action ? TOOL.key + keyOf(hints.length + at) : 0);
  const letters =
    total(levels.map((name) => textWidth(name) + LEVEL.sides + LEVEL.after)) +
    HINTS.sides -
    HINTS.after +
    total(hints.map(({ text }, at) => keyOf(at) + KEY.after + textWidth(text) + HINTS.after)) +
    total(tools.map(toolOf));
  const boxes = [levels, hints, tools].length;
  const room = width - 2 * ROW.sides - (boxes - 1) * ROW.gap - 2 * boxes * ROW.border;
  const size = room / letters;
  return size < ROW.letters ? Math.floor(size * 100) / 100 : undefined;
}
