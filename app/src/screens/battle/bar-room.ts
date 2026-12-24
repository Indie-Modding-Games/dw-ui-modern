import { useControls } from "../../contract/game";
import { useInsets, useRoom } from "../../contract/safe-area";
import { useText } from "../../contract/text";
import { isDrawn } from "../../parts/SmallKey";
import { STAGE } from "../../parts/Stage";
import { textWidth } from "../../parts/text-width";
import { type Command, groupsOf, QUICK_KEYS } from "./commands";
import { useOrderNames } from "./order-names";

/** The measures of battle-folder.css that decide what fits in the row of orders, in dp. */
const ROW = { left: 408, right: 32 };
const ORDER = { letters: 20, sides: 22, arrow: 26 };
const CROSS = { gap: 8, after: 10 };
const GAP = { others: 4, techniques: 3, flee: 3 };

export interface BarRoom {
  /** Whether the bag's button fits before the flight. */
  bag: boolean;
  /** Where the last button ends, and how far the name of an order may go. */
  end: number;
  limit: number;
  /** The cross of stances: the room it takes, where it starts in it and how wide each side is, by the widest stance. */
  cross: { width: number; left: number; side: number };
}

const total = (widths: readonly number[], gap: number) =>
  widths.reduce((sum, width) => sum + width + gap, 0);

/** What the orders leave free in their row. */
export function useBarRoom(commands: readonly Command[]): BarRoom {
  const { width } = useRoom(STAGE, useInsets());
  const bagName = useText("battle.bag.open");
  const names = useOrderNames(commands);
  const controls = useControls(commands.map(({ command }) => QUICK_KEYS[command] ?? ""));
  const widthOf = (order: Command) => {
    const at = commands.indexOf(order);
    const control = QUICK_KEYS[order.command] ? controls[at] : undefined;
    if (control && isDrawn(control)) return ORDER.arrow + ORDER.sides;
    return textWidth(control?.label || names[at] || "") * ORDER.letters + ORDER.sides;
  };
  const { stances, others, techniques, flee } = groupsOf(commands);
  const [, left, right] = stances;
  const side = Math.max(0, ...stances.map(widthOf));
  const slack = (order: Command | undefined) => (order ? (side - widthOf(order)) / 2 : 0);
  const across = 2 * side + CROSS.gap + CROSS.after - slack(left) - slack(right);
  const cross = { width: stances.length > 0 ? across : 0, left: -slack(left), side };
  const start =
    cross.width +
    total(others.map(widthOf), GAP.others) +
    total(techniques.map(widthOf), GAP.techniques);
  const bagEnd = start + textWidth(bagName) * ORDER.letters + ORDER.sides;
  const limit = width - ROW.left - ROW.right - (flee ? widthOf(flee) + GAP.flee : 0);
  const bag = bagEnd <= limit;
  return { bag, end: bag ? bagEnd : start, limit, cross };
}
