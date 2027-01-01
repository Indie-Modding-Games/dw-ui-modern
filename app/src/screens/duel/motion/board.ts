import { getState, type StateKey } from "@adoriona/orion-host";
import { Places } from "../../../contract/places";
import { countTo, type Placed, SIDE, type Who } from "../duel";
import { type DuelCardFace, cardsNow } from "../duel-cards";

const HAND = [0, 1, 2, 3];
const ATTACKS = [0, 1, 2];

type Card = DuelCardFace | null;

export interface SideBoard {
  back: string;
  active: Card;
  support: Card;
  trash: Card;
  /** The forms under the creature, the last one first. */
  below: readonly Card[];
  belowCount: number;
  /** The cards that gave points, the oldest first. */
  charged: readonly Card[];
  points: number;
  deck: number;
  discard: number;
  cards: number;
  hp: number;
  hpFull: number;
  hpLost: number;
  wins: number;
  choice: number;
}

/** The table as it was drawn, to see what a change moved. */
export interface Board {
  page: string;
  pageSide: Who;
  pages: number;
  round: number;
  step: string;
  stage: string;
  choosing: number;
  hand: readonly Card[];
  you: SideBoard;
  rival: SideBoard;
}

const valueOf = (name: string): unknown => getState(`setting.card_duel.${name}` as StateKey);
export const numberNow = (name: string): number => Number(valueOf(name)) || 0;
export const wordNow = (name: string): string => String(valueOf(name) ?? "");
export const placesNow = (name: Placed): Places =>
  new Places((valueOf(name) as { at: string; value: unknown }[] | null) ?? []);

type SideNumber = "deck" | "discard" | "hand" | "hp" | "hp_full" | "hp_lost" | "points" | "wins";

function sideReader(): (who: Who) => SideBoard {
  const number = (name: SideNumber) => {
    const values = placesNow(`side.<n>.${name}`);
    return (at: number) => values.number(`${at}`);
  };
  const [deck, discard, cards] = [number("deck"), number("discard"), number("hand")];
  const [hp, hpFull, hpLost] = [number("hp"), number("hp_full"), number("hp_lost")];
  const [points, wins] = [number("points"), number("wins")];
  const choices = placesNow("side.<n>.choice");
  const attacks = placesNow("side.<n>.attack.<n>");
  const actives = cardsNow("side.<n>.active", placesNow);
  const supports = cardsNow("side.<n>.played", placesNow);
  const trashes = cardsNow("side.<n>.discard_top", placesNow);
  const forms = cardsNow("side.<n>.below.<n>", placesNow);
  const charges = cardsNow("side.<n>.points_card.<n>", placesNow);
  const belows = placesNow("side.<n>.below.count");
  const counts = placesNow("side.<n>.points_card.count");
  const backs = placesNow("side.<n>.back");
  return (who) => {
    const at = SIDE[who];
    const active = actives(at);
    const values = ATTACKS.map((slot) => attacks.number(`${at}.${slot}`));
    return {
      back: backs.text(`${at}`),
      active: active && { ...active, hp: hp(at), attacks: values },
      support: supports(at),
      trash: trashes(at),
      below: countTo(belows.number(`${at}`)).map((place) => forms(`${at}.${place}`)),
      belowCount: belows.number(`${at}`),
      charged: countTo(counts.number(`${at}`))
        .map((place) => charges(`${at}.${place}`))
        .reverse(),
      points: points(at),
      deck: deck(at),
      discard: discard(at),
      cards: cards(at),
      hp: hp(at),
      hpFull: hpFull(at),
      hpLost: hpLost(at),
      wins: wins(at),
      choice: choices.has(`${at}`) ? choices.number(`${at}`) : -1,
    };
  };
}

export function readBoard(): Board {
  const side = sideReader();
  const hand = cardsNow("hand.<n>", placesNow);
  return {
    page: wordNow("note.kind"),
    pageSide: wordNow("note.side") === "rival" ? "rival" : "you",
    pages: numberNow("notes"),
    round: numberNow("round"),
    step: wordNow("step"),
    stage: wordNow("stage"),
    choosing: numberNow("choosing"),
    hand: HAND.map(hand),
    you: side("you"),
    rival: side("rival"),
  };
}

const DECK_SIZE = 30;

const emptySide = ({ back, wins }: SideBoard): SideBoard => ({
  back,
  active: null,
  support: null,
  trash: null,
  below: [],
  belowCount: 0,
  charged: [],
  points: 0,
  deck: DECK_SIZE,
  discard: 0,
  cards: 0,
  hp: 0,
  hpFull: 0,
  hpLost: 0,
  wins,
  choice: -1,
});

/** What a new duel starts from: two whole decks. */
export const emptyBoard = (board: Board): Board => ({
  page: "",
  pageSide: "you",
  pages: 0,
  round: 0,
  step: "",
  stage: "",
  choosing: 0,
  hand: HAND.map(() => null),
  you: emptySide(board.you),
  rival: emptySide(board.rival),
});

const markOf = (side: SideBoard): string =>
  [
    side.active?.id,
    side.support?.id,
    side.belowCount,
    side.charged.length,
    side.deck,
    side.discard,
    side.cards,
    side.hp,
    side.hpLost,
    side.wins,
  ].join();

const momentOf = (board: Board): string =>
  [
    board.pages,
    board.page,
    board.round,
    board.step,
    board.choosing,
    markOf(board.you),
    markOf(board.rival),
  ].join("|");

/** Whether two boards are the same moment: the cursor and the panels change without the board. */
export const isSameMoment = (one: Board, other: Board): boolean =>
  momentOf(one) === momentOf(other);
