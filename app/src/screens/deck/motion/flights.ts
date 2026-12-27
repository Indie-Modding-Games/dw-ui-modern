import * as ease from "../../../parts/motion/ease";
import type { DeckCard } from "../deck-cards";
import { builder, FLIGHTS, flightId, type Flown } from "./builder";

/** The middle of a card on the stage, and its width. */
export interface Spot {
  x: number;
  y: number;
  width: number;
}

export const FLIGHT = { seconds: 0.36, apart: 0.07 };
const ARC = 26;
/** How fast a card that leaves the deck is gone at the end of its way. */
const FADES = 4;
const COPIES = Array.from({ length: FLIGHTS }, (_, copy) => flightId(copy));

interface Way {
  from: Spot;
  /** Where to at each moment, for the stacks may make room meanwhile. */
  to: () => Spot;
  at: number;
  /** Whether it fades as it arrives. */
  leaves?: boolean;
}

/** A copy of the card flies; its name, or null when all the copies are in the air. */
export function fly(card: DeckCard, { from, to, at, leaves = false }: Way): string | null {
  const id = COPIES.find((copy) => builder.held.get<Flown>(copy) === undefined);
  if (id === undefined) return null;
  builder.held.set(id, { card: { ...card, missing: 0 }, width: from.width });
  builder.timeline.add({
    key: id,
    at,
    seconds: FLIGHT.seconds,
    step: (time) => {
      const share = time / FLIGHT.seconds;
      const k = ease.glide(share);
      const goal = to();
      builder.poses.put(id, {
        x: from.x + (goal.x - from.x) * k,
        y: from.y + (goal.y - from.y) * k - ARC * 4 * share * (1 - share),
        scale: 1 + (goal.width / from.width - 1) * k,
        opacity: leaves ? Math.min(1, (1 - share) * FADES) : 1,
      });
    },
    done: () => {
      builder.poses.clear(id);
      builder.held.set(id, undefined);
    },
  });
  return id;
}
