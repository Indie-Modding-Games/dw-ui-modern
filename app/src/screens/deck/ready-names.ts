import { useTexts } from "../../contract/text";
import { TYPES } from "./deck";

/** The names on offer, for who has no keyboard: the colours of the cards and one more. */
export const useReadyNames = (): string[] =>
  useTexts([...TYPES.map((type) => `card_duel.specialty.${type}`), "card_deck.name.favourite"]);
