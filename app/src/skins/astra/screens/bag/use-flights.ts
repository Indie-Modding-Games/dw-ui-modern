import { useLayoutEffect, useRef, useState } from "react";
import type { Slot } from "../../../../contract/screens/partner_menu";
import * as ease from "../../../../parts/motion/ease";
import { Mover, useLanding } from "../../../../parts/motion/mover";
import { isStill } from "../../../../parts/motion/timeline";

const FLIGHT_S = 0.32;
const FADE_S = 0.2;
/** Each sets off a little after the one before it, up to a bag's worth. */
const STAGGER_S = 0.012;
const OVER = 1;

export const flightOf = ({ index }: Slot): string => `item-${index}`;

interface Grid {
  columns: number;
  /** From a slot to the next one, in dp. */
  width: number;
  height: number;
}

/**
 * Takes each item from where it was seen to where it is now, when the bag is sorted, filtered or an item is moved.
 * What it holds by the name of a flight is whether it goes on.
 */
export function useFlights(shown: readonly Slot[], { columns, width, height }: Grid): Mover {
  const [mover] = useState(() => new Mover());
  const places = useRef<ReadonlyMap<string, number> | null>(null);

  useLayoutEffect(() => {
    const before = places.current;
    const items = shown.flatMap((slot, place) => (slot.empty ? [] : [{ slot, place }]));
    places.current = new Map(items.map(({ slot, place }) => [slot.name, place]));
    if (!before || isStill()) return;
    const { poses, held } = mover;
    const going = items.filter(({ slot, place }) => before.get(slot.name) !== place);
    for (const [turn, { slot, place }] of going.entries()) {
      const id = flightOf(slot);
      const from = before.get(slot.name);
      if (from === undefined) {
        poses.enter(id, FADE_S, { opacity: 0 });
        continue;
      }
      const x = ((from % columns) - (place % columns)) * width;
      const y = (Math.floor(from / columns) - Math.floor(place / columns)) * height;
      const fly = (on: boolean) => {
        poses.raise(id, on ? OVER : null);
        held.set(id, on || undefined);
      };
      poses.walk(id, { from: { x, y }, at: turn * STAGGER_S, done: () => fly(false) }, [
        { seconds: FLIGHT_S, ease: ease.settle, x: 0, y: 0 },
      ]);
      fly(true);
    }
  });
  useLanding(mover);
  return mover;
}
