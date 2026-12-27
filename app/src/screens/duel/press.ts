import { tellDuel } from "./duel";
import { lookedAt } from "./motion/covers";
import { table } from "./motion/table";

/** What only lands the cards when some are moving: the next press acts. */
const LANDS = ["confirm", "cancel", "next"];
const LANDS_ON = ["card:", "look:"];

const onlyLands = (action: string): boolean =>
  LANDS.includes(action) || LANDS_ON.some((start) => action.startsWith(start));

/** What the player presses. */
export function press(action: string): void {
  const moving = table.timeline.isBusy();
  if (moving) table.timeline.finish();
  if (moving && onlyLands(action)) return;
  lookedAt(action);
  tellDuel(action);
}

/** What a click on a part of the table does. */
export const pressing = (action: string) => () => press(action);
