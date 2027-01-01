import type { Who } from "../duel";
import { table } from "../motion/table";
import type { Figures } from "./figures";
import type { Player } from "./player";
import type { EventKind } from "./scene";

interface Shown {
  figures: Figures;
  player: Player;
}

let shown: Shown | null = null;

/** Gives the table that is shown; `null` when it goes. */
export function showLiving(next: Shown | null): void {
  shown?.player.stop();
  shown = next;
}

/** Tells the table what happens to a side, `at` seconds from now. */
export function answer(kind: EventKind, who: Who, at = 0): void {
  if (!shown) return;
  shown.figures.answer(kind, who, at);
  const done = () => shown?.player.add(kind, who);
  table.timeline.add({
    key: `table ${kind} ${who}`,
    at,
    seconds: 0,
    passes: true,
    done,
  });
}

/** How long a strike waits for the live creature that makes it. */
export const windup = (): number => shown?.figures.windup ?? 0;

/** The finger or the mouse on the table, where no card is. */
export function touchTable(x: number, y: number): void {
  const touched = shown?.player.touch(x, y);
  if (touched) shown?.figures.touch(touched);
}
