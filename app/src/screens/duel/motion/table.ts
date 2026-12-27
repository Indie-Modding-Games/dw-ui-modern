import { Mover } from "../../../parts/motion/mover";
import type { DuelCardFace } from "../duel-cards";
import type { Who } from "../duel";

/** What moves on the card duel's table. */
export const table = new Mover();

/** Over what lies on the table, under what covers it. */
export const FLYING = 5;

export interface ShownPile {
  face: DuelCardFace | null;
  count: number;
}

export const discardOf = (who: Who): string => `${who}-discard`;

/** The discard keeps what it showed before while something flies to it. */
export const keepDiscard = (who: Who, shown: ShownPile | undefined): void =>
  table.held.set(discardOf(who), shown);
