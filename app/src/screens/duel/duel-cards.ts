import { reuse } from "@adoriona/orion-host";
import { useRef } from "react";
import type { CardFace } from "../../parts/cards/DuelCard";
import type { Places } from "../../contract/places";
import { type Placed, useDuelPlaces, useNumber, useWord } from "./duel";

const ATTACKS = [0, 1, 2];

export interface DuelCardFace extends CardFace {
  cross: number;
  cost: number;
  points: number;
  effect: number;
}

/** Where the table has cards: a list of them in each. */
type CardsAt =
  | "hand.<n>"
  | "deck.<n>"
  | "side.<n>.active"
  | "side.<n>.played"
  | "side.<n>.discard_top"
  | "side.<n>.points_card.<n>"
  | "side.<n>.below.<n>"
  | "guide.<n>";

/** Reads the card of a place, null when the place is empty. */
export type CardAt = (at: string | number) => DuelCardFace | null;

interface CardSource {
  field: (name: string) => number;
  hasCard: boolean;
  kind: string;
  picture: string;
  attack: (slot: number) => number;
}

function cardOf({ field, hasCard, kind, picture, attack }: CardSource): DuelCardFace | null {
  const id = field("card");
  if (!hasCard || id < 0) return null;
  return {
    id,
    kind,
    picture,
    original: "",
    specialty: field("specialty"),
    level: field("level"),
    hp: field("hp"),
    cross: field("cross"),
    cost: field("cost"),
    points: field("points"),
    effect: field("effect"),
    attacks: ATTACKS.map(attack),
  };
}

interface CardPlaces {
  fields: Places;
  kinds: Places;
  pictures: Places;
  attacks: Places;
}

function cardIn({ fields, kinds, pictures, attacks }: CardPlaces, at: string): DuelCardFace | null {
  return cardOf({
    field: (name) => fields.number(`${at}.${name}`),
    hasCard: fields.has(`${at}.card`),
    kind: kinds.text(at),
    picture: pictures.text(at),
    attack: (slot) => attacks.number(`${at}.${slot}`),
  });
}

/** The cards of a place as they are now, outside a drawing. */
export function cardsNow(cards: CardsAt, read: (name: Placed) => Places): CardAt {
  const places = {
    fields: read(`${cards}.<id>` as Placed),
    kinds: read(`${cards}.kind` as Placed),
    pictures: read(`${cards}.picture` as Placed),
    attacks: read(`${cards}.attack.<n>` as Placed),
  };
  return (at) => cardIn(places, `${at}`);
}

export function useCards(cards: CardsAt): CardAt {
  const fields = useDuelPlaces(`${cards}.<id>` as Placed);
  const kinds = useDuelPlaces(`${cards}.kind` as Placed);
  const pictures = useDuelPlaces(`${cards}.picture` as Placed);
  const attacks = useDuelPlaces(`${cards}.attack.<n>` as Placed);
  const kept = useRef(new Map<string, DuelCardFace | null>()).current;
  return (place) => {
    const at = `${place}`;
    kept.set(at, reuse(kept.get(at), cardIn({ fields, kinds, pictures, attacks }, at)));
    return kept.get(at) ?? null;
  };
}

/** The card the player looks at up close. */
export function useDetail(): DuelCardFace | null {
  const fields = useDuelPlaces("detail.<id>");
  const attacks = useDuelPlaces("detail.attack.<n>");
  const kind = useWord("detail.kind");
  const picture = useWord("detail.picture");
  const open = useNumber("details") === 1;
  if (!open) return null;
  return cardOf({
    field: (name) => fields.number(name),
    hasCard: fields.has("card"),
    kind,
    picture,
    attack: (slot) => attacks.number(`${slot}`),
  });
}
