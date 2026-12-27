import { useKept } from "../../contract/kept";
import type { CardFace } from "../../parts/cards/DuelCard";
import { countTo, type Rarity, useFlag, useMarketPlaces, useNumber } from "./market";
import type { Hint } from "./MarketParts";

const ATTACKS = [0, 1, 2];

export interface ShownCard extends CardFace {
  slot: number;
  cross: number;
  rarity: Rarity;
  copies: number;
  count: number;
  worth: number;
  isNew: boolean;
  shiny: boolean;
  featured: boolean;
  marked: boolean;
  /** How many copies the deck in use has; -1 when a deck may not have the card. */
  inDeck: number;
}

/** The cards of the view: the featured one, those of a purchase, the spares, a set's or the one up close. */
export function useShownCards(): ShownCard[] {
  const fields = useMarketPlaces("card.<n>.<id>");
  const kinds = useMarketPlaces("card.<n>.kind");
  const pictures = useMarketPlaces("card.<n>.picture");
  const names = useMarketPlaces("card.<n>.name");
  const attacks = useMarketPlaces("card.<n>.attack.<n>");
  const rarities = useMarketPlaces("card.<n>.rarity");
  const copies = useMarketPlaces("card.<n>.copies");
  const counts = useMarketPlaces("card.<n>.count");
  const worths = useMarketPlaces("card.<n>.worth");
  const fresh = useMarketPlaces("card.<n>.new");
  const shiny = useMarketPlaces("card.<n>.shiny");
  const featured = useMarketPlaces("card.<n>.featured");
  const marked = useMarketPlaces("card.<n>.marked");
  const inDeck = useMarketPlaces("card.<n>.in_deck");
  const cards = countTo(useNumber("card.count")).map((slot) => {
    const at = `${slot}`;
    return {
      slot,
      id: fields.has(`${at}.card`) ? fields.number(`${at}.card`) : -1,
      level: fields.number(`${at}.level`),
      specialty: fields.number(`${at}.specialty`),
      hp: fields.number(`${at}.hp`),
      cross: fields.number(`${at}.cross`),
      kind: kinds.text(at),
      picture: pictures.text(at),
      original: names.text(at),
      attacks: ATTACKS.map((attack) => attacks.number(`${at}.${attack}`)),
      rarity: rarities.number(at) as Rarity,
      copies: copies.number(at),
      count: counts.number(at),
      worth: worths.number(at),
      isNew: fresh.on(at),
      shiny: shiny.on(at),
      featured: featured.on(at),
      marked: marked.on(at),
      inDeck: inDeck.has(at) ? inDeck.number(at) : -1,
    };
  });
  return useKept(cards);
}

/** The key that puts the chosen card in the deck in use, for a card a deck may have. */
export function useDeckHint(cards: readonly ShownCard[]): Hint | null {
  const cursor = useNumber("card.cursor");
  const open = useFlag("deck");
  const fits = open && (cards[cursor]?.inDeck ?? -1) >= 0;
  return fits ? { step: "menu", text: "deck" } : null;
}
