import { useKept } from "../../contract/kept";
import type { CardFace } from "../../parts/cards/DuelCard";
import { countTo, useDeckPlaces, useNumber, useWord } from "./deck";

const ATTACKS = [0, 1, 2];
/** What the game says for a card the pack lacks. */
const LOST = -1;

export interface DeckCard extends CardFace {
  slot: number;
  /** Whether the pack of cards has it. */
  known: boolean;
  points: number;
  cost: number;
  cross: number;
  effect: number;
  copies: number;
  /** How many the deck may have. */
  usable: number;
  /** How many of the deck's the player does not own. */
  missing: number;
}

type Group = "card" | "pair" | "stack";

/** The cards of a group: the ones owned that show, the pairs of the chosen one or the deck's. */
export function useDeckCards(group: Group, count: number): DeckCard[] {
  const fields = useDeckPlaces(`${group}.<n>.<id>`);
  const kinds = useDeckPlaces(`${group}.<n>.kind`);
  const pictures = useDeckPlaces(`${group}.<n>.picture`);
  const attacks = useDeckPlaces(`${group}.<n>.attack.<n>`);
  const ids = useDeckPlaces(`${group}.<n>.id`);
  const copies = useDeckPlaces(`${group}.<n>.copies`);
  const usable = useDeckPlaces(`${group}.<n>.usable`);
  const missing = useDeckPlaces(`${group}.<n>.missing`);
  const cards = countTo(count).map((slot) => {
    const at = `${slot}`;
    return {
      slot,
      id: ids.number(at),
      known: fields.has(`${at}.card`) && fields.number(`${at}.card`) > LOST,
      level: fields.number(`${at}.level`),
      specialty: fields.number(`${at}.specialty`),
      hp: fields.number(`${at}.hp`),
      points: fields.number(`${at}.points`),
      cost: fields.number(`${at}.cost`),
      cross: fields.number(`${at}.cross`),
      effect: fields.number(`${at}.effect`),
      kind: kinds.text(at),
      picture: pictures.text(at),
      original: "",
      attacks: ATTACKS.map((attack) => attacks.number(`${at}.${attack}`)),
      copies: copies.number(at),
      usable: usable.number(at),
      missing: missing.number(at),
    };
  });
  return useKept(cards);
}

/** The card under the cursor. */
export function usePickedCard(): DeckCard {
  const fields = useDeckPlaces("picked.<id>");
  const attacks = useDeckPlaces("picked.attack.<n>");
  const card = {
    slot: 0,
    id: useNumber("picked.id"),
    known: fields.has("card") && fields.number("card") > LOST,
    level: fields.number("level"),
    specialty: fields.number("specialty"),
    hp: fields.number("hp"),
    points: fields.number("points"),
    cost: fields.number("cost"),
    cross: fields.number("cross"),
    effect: fields.number("effect"),
    kind: useWord("picked.kind"),
    picture: useWord("picked.picture"),
    original: "",
    attacks: ATTACKS.map((attack) => attacks.number(`${attack}`)),
    copies: useNumber("picked.copies"),
    usable: useNumber("picked.usable"),
    missing: useNumber("picked.missing"),
  };
  return useKept(card);
}
