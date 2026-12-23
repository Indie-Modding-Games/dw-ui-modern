import { useHostState } from "@adoriona/orion-react";
import { useControls } from "../../contract/game";
import { useText, useTexts } from "../../contract/text";
import { isDrawn } from "../../parts/SmallKey";
import { STAGE } from "../../parts/Stage";
import { textWidth } from "../../parts/text-width";
import { type Command, groupsOf, QUICK_KEYS } from "./commands";

/** The measures of battle-folder.css that decide what fits in the row of orders, in dp. */
const ROW = { left: 400, right: 24 };
const ORDER = { letters: 20, sides: 22, arrow: 26 };
const CROSS = { side: 42, gap: 8, after: 10 };
const GAP = { others: 4, techniques: 3, flee: 3 };

export interface BarRoom {
  /** Whether the bag's button fits before the flight. */
  bag: boolean;
  /** Where the last button ends, and how far the name of an order may go. */
  end: number;
  limit: number;
}

const total = (widths: readonly number[], gap: number) =>
  widths.reduce((sum, width) => sum + width + gap, 0);

/** What the orders leave free in their row. */
export function useBarRoom(commands: readonly Command[]): BarRoom {
  const { width = STAGE.width } = useHostState("host.look") ?? {};
  const bagName = useText("battle.bag.open");
  const names = useTexts(commands.map(({ label_key }) => label_key));
  const controls = useControls(commands.map(({ command }) => QUICK_KEYS[command] ?? ""));
  const widthOf = (order: Command) => {
    const at = commands.indexOf(order);
    const control = QUICK_KEYS[order.command] ? controls[at] : undefined;
    if (control && isDrawn(control)) return ORDER.arrow + ORDER.sides;
    return textWidth(control?.label ?? names[at] ?? "") * ORDER.letters + ORDER.sides;
  };
  const { stances, others, techniques, flee } = groupsOf(commands);
  const side = Math.max(CROSS.side, ...stances.map(widthOf));
  const start =
    (stances.length > 0 ? 2 * side + CROSS.gap + CROSS.after : 0) +
    total(others.map(widthOf), GAP.others) +
    total(techniques.map(widthOf), GAP.techniques);
  const bagEnd = start + textWidth(bagName) * ORDER.letters + ORDER.sides;
  const limit = width - ROW.left - ROW.right - (flee ? widthOf(flee) + GAP.flee : 0);
  const bag = bagEnd <= limit;
  return { bag, end: bag ? bagEnd : start, limit };
}
