import { useInsets, useRoom } from "../../contract/safe-area";
import { useText } from "../../contract/text";
import { STAGE } from "../../parts/Stage";
import { textWidth } from "../../parts/text-width";
import { type PerSkin, useSkin } from "../../skins/use-skin";
import { type Command, groupsOf } from "./commands";

export interface Spot {
  left: number;
  top: number;
  width: number;
  height: number;
}
interface Size {
  width: number;
  height: number;
}

/** The bar's place from its sides, how big a button is and the least its words get, in dp. */
interface BarLook {
  left: number;
  bottom: number;
  side: number;
  /** The bag's button; null where only its key opens it. */
  bag: Size | null;
  flee: Size;
}
const LOOKS: PerSkin<BarLook> = {
  pixel: { left: 36, bottom: 36, side: 54, bag: null, flee: { width: 54, height: 54 } },
  astra: {
    left: 30,
    bottom: 40,
    side: 44,
    bag: { width: 108, height: 44 },
    flee: { width: 96, height: 36 },
  },
};
/** In sides of a button. */
const FOOT = 0.45;
const GAP = 0.25;
const ABOVE_MIDDLE = 2.25;
const AFTER = 0.3;
/** The letters of a button's word and its two sides, in dp. */
const WORD = { letters: 18, sides: 24 };
const STEP = { others: 1.12, techniques: 1.1 };

export interface BarRoom {
  look: BarLook;
  height: number;
  /** The middle of the row of buttons, from the top of the bar. */
  middle: number;
  spots: ReadonlyMap<Command, Spot>;
  /** Where the bag's button goes, when it fits before the flight. */
  bag: Spot | null;
  /** Where the last button ends, and how far the name of an order may go. */
  end: number;
  limit: number;
}

/** Where each order stands: the stances in a cross, the others and the techniques after it, the flight at the end. */
export function useBarRoom(commands: readonly Command[]): BarRoom {
  const look = useSkin(LOOKS);
  const bagWord = useText("battle.bag.open");
  const { width } = useRoom(STAGE, useInsets());
  const { side } = look;
  const { stances, others, techniques, flee } = groupsOf(commands);
  const gap = GAP * side;
  const middle = ABOVE_MIDDLE * side;
  const height = middle + (0.5 + GAP + 1 + FOOT) * side;
  const row = middle - side / 2;
  const across = side + gap;
  const spots = new Map<Command, Spot>();
  const put = (command: Command | undefined, left: number, top: number) => {
    if (command) spots.set(command, { left, top, width: side, height: side });
  };
  const [above, left, right, foot] = stances;
  put(above, across / 2, 0);
  put(left, 0, row);
  put(right, across, row);
  put(foot, across / 2, row + side + gap);
  let next = stances.length > 0 ? across + side + AFTER * side : 0;
  let end = stances.length > 0 ? across + side : 0;
  const follow = (some: readonly Command[], step: number) =>
    some.forEach((command) => {
      put(command, next, row);
      end = next + side;
      next += step * side;
    });
  follow(others, STEP.others);
  follow(techniques, STEP.techniques);

  const whole = width - 2 * look.left;
  const fleeLeft = whole - look.flee.width;
  if (flee) {
    spots.set(flee, { ...look.flee, left: fleeLeft, top: middle - look.flee.height / 2 });
  }
  const limit = flee ? fleeLeft - gap : whole;
  const bagWidth = Math.max(look.bag?.width ?? 0, textWidth(bagWord) * WORD.letters + WORD.sides);
  const bag =
    look.bag && next + bagWidth <= limit
      ? { ...look.bag, width: bagWidth, left: next, top: middle - look.bag.height / 2 }
      : null;
  if (bag) end = bag.left + bag.width;
  return { look, height, middle, spots, bag, end, limit };
}
