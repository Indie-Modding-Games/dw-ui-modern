import type { Who } from "../duel";
import type { DuelCardFace } from "../duel-cards";
import type { Board } from "./board";
import { rivalPlace } from "./hand-fan";
import { milled, recovered } from "./piles";
import { type Place, placeOf, POINTS_SHOWN, pointsPlace } from "./places";
import { leftFrom } from "./travel";

/** A card on its way to the discard or to the deck. */
export interface Flown {
  /** Null for one nobody saw. */
  face: DuelCardFace | null;
  from: Place;
  turn?: number;
  /** Whether it shows its back all the way. */
  hidden?: boolean;
  /** The shadow it leaves with. */
  shade?: number;
  /** Whether it is not seen until it leaves. */
  waits?: boolean;
}

/** The cards of the player's hand that went nowhere else on the table. */
function leftHand(before: Board, now: Board): Flown[] {
  const taken: number[] = [];
  const take = (face: DuelCardFace | null | undefined, had = false) => {
    if (face && !had) taken.push(face.id);
  };
  const [was, is] = [before.you, now.you];
  take(is.support, was.support !== null);
  if (is.belowCount > was.belowCount || !was.active) take(is.active);
  if (is.charged.length > was.charged.length) take(is.charged.at(-1));
  return before.hand.flatMap((card, slot) => {
    if (!card || now.hand[slot]?.id === card.id) return [];
    const place = taken.indexOf(card.id);
    if (place < 0) return [{ face: card, from: leftFrom(slot) }];
    taken.splice(place, 1);
    return [];
  });
}

/** The rival's, as backs: the whole hand when it asks for a new one, else those it did not play. */
function leftRivalHand(before: Board, now: Board): Flown[] {
  const [was, is] = [before.rival, now.rival];
  const charged = is.charged.length > was.charged.length;
  const supports = is.support !== null && was.support === null;
  const arrived = is.belowCount > was.belowCount || (is.active !== null && was.active === null);
  const played = [charged, supports, arrived && now.page !== "revived"].filter(Boolean).length;
  const count = now.page === "rival_redrew" ? was.cards : was.cards - is.cards - played;
  return Array.from({ length: Math.max(0, count) }, (_, place) => ({
    face: null,
    from: rivalPlace(place, was.cards),
    turn: 180,
  }));
}

/** The slot of the hand a support was taken back to, null when it was not. */
export function takenBack(before: Board, now: Board): number | null {
  const support = before.you.support;
  if (!support || now.you.support || now.you.discard !== before.you.discard) return null;
  const slot = now.hand.findIndex(
    (card, at) => card?.id === support.id && before.hand[at]?.id !== card.id,
  );
  return slot < 0 ? null : slot;
}

const supportLeft = (before: Board, now: Board, who: Who): boolean =>
  before[who].support !== null &&
  now[who].support === null &&
  !(who === "you" && takenBack(before, now) !== null);

function leftTable(before: Board, now: Board, who: Who): Flown[] {
  const [was, is] = [before[who], now[who]];
  const cards: Flown[] = [];
  if (supportLeft(before, now, who)) {
    cards.push({ face: was.support, from: placeOf(who, "support") });
  }
  if (is.charged.length < was.charged.length) {
    const shown = was.charged.slice(-POINTS_SHOWN);
    cards.push(...shown.map((face, place) => ({ face, from: pointsPlace(who, place) })));
  }
  const fell = before.page === "knockout" && before.pageSide === who;
  if (was.active && !is.active && !fell) {
    cards.push({ face: was.active, from: placeOf(who, "field") });
  }
  return cards;
}

/** What the discard got from elsewhere than the table: negative when it lost some. */
function discardGain(before: Board, now: Board, who: Who): number {
  const [was, is] = [before[who], now[who]];
  const points = Math.max(0, was.charged.length - is.charged.length);
  const support = supportLeft(before, now, who) ? 1 : 0;
  const creature = was.active && !is.active ? 1 + was.belowCount : 0;
  return is.discard - was.discard - points - support - creature;
}

/** The cards of a side that go to the discard, and those that go back to the deck. */
export function flowsOf(before: Board, now: Board, who: Who): { thrown: Flown[]; back: Flown[] } {
  const [was, is] = [before[who], now[who]];
  const hand = who === "you" ? leftHand(before, now) : leftRivalHand(before, now);
  const gain = discardGain(before, now, who);
  const thrown = hand.slice(0, Math.max(0, gain)).map((card, order) => {
    if (card.turn === undefined) return card;
    const hidden = !(order === hand.length - 1 && is.trash);
    return { ...card, hidden, face: hidden ? null : is.trash };
  });
  const back = hand.slice(Math.max(0, gain));
  thrown.push(...leftTable(before, now, who));
  if (was.deck > is.deck && gain > hand.length) {
    thrown.push(...milled(who, was, is, Math.min(gain - hand.length, was.deck - is.deck)));
  } else if (gain < 0) {
    back.push(...recovered(who, was, -gain));
  }
  return { thrown, back };
}
