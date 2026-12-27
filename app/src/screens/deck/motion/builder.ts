import { Mover } from "../../../parts/motion/mover";
import type { DeckCard } from "../deck-cards";

/** What moves in the deck builder. */
export const builder = new Mover();

export interface DrawnCard {
  card: DeckCard;
  left: number;
  top: number;
  width: number;
}

/** The cards on the screen, by what moves them. */
export const drawn = new Map<string, DrawnCard>();

export const WINDOW = "dialog";
export const VEIL = "veil";
export const NOTE = "note";
export const CHOSEN = "chosen";
export const ownedId = (slot: number): string => `owned-${slot}`;
export const stackId = (slot: number): string => `stack-${slot}`;
export const pairId = (slot: number): string => `pair-${slot}`;

export const FLIGHTS = 4;
export const flightId = (copy: number): string => `flight-${copy}`;

/** A card that flies between the ones owned and the deck. */
export interface Flown {
  card: DeckCard;
  width: number;
}
