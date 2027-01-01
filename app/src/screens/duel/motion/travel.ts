import * as ease from "../../../parts/motion/ease";
import type { Leg } from "../../../parts/motion/poses";
import type { Who } from "../duel";
import { answer } from "../living/living";
import type { Board, SideBoard } from "./board";
import { flash } from "./effects";
import type { Flown } from "./flows";
import * as fan from "./hand-fan";
import * as loose from "./loose";
import { type Place, placeOf, POINTS_SHOWN, pointsPlace, poseOver, topOf } from "./places";
import { FLYING, keepDiscard, table } from "./table";

const DRAW = { seconds: 0.68, apart: 0.14, arc: 34 };
const PLAY = { seconds: 0.56, lands: 0.18, arc: 30, lift: 1.05 };
const CHARGE = { seconds: 0.48, arc: 22, moves: 0.3 };
const SUPPORT = { seconds: 0.5, waits: 0.08, turns: 0.45, arc: 20, turnArc: 8 };
const LEAVE = { seconds: 0.5, apart: 0.07, arc: 18 };
const APPEARS = 0.2;
const LANDS = 0.06;
const BACK = 180;
const SLOTS = [0, 1, 2, 3];

let left: readonly Place[] = [];

/** Keeps where the hand's cards were drawn before this change. */
export function remember(): void {
  left = SLOTS.map(fan.placeNow);
}

export const leftFrom = (slot: number): Place => left[slot]!;

interface Origin {
  from: Place;
  /** Whether nobody has seen the card there. */
  hidden: boolean;
}

/** Where a card that has just been played comes from: the hand, or the deck's top. */
export function originOf(before: Board, now: Board, who: Who, card: number): Origin {
  const deck = { from: topOf(who, "deck", now[who].deck), hidden: true };
  if (who === "you") {
    const slot = before.hand.findIndex((was, at) => was?.id === card && now.hand[at]?.id !== card);
    return slot < 0 ? deck : { from: leftFrom(slot), hidden: false };
  }
  const { cards } = before.rival;
  if (cards === 0 || now.rival.deck !== before.rival.deck) return deck;
  return {
    from: fan.rivalPlace(Math.floor((cards - 1) / 2), cards),
    hidden: true,
  };
}

/** The pose a played card starts from, over its new place. */
export const startOver = ({ from, hidden }: Origin, home: Omit<Place, "angle">) => {
  const start = poseOver(from, home);
  return hidden ? { ...start, turn: BACK, angle: 0 } : start;
};

/** Raises what holds a card until the card lands. */
export function raised(id: string): () => void {
  table.poses.raise(id, FLYING);
  return () => table.poses.raise(id, null);
}

export function placeCreature(before: Board, now: Board, who: Who, at: number): void {
  const field = placeOf(who, "field");
  const from = startOver(originOf(before, now, who, now[who].active!.id), field);
  const lands = at + PLAY.seconds;
  for (const part of ["life", "first"]) {
    table.poses.enter(`${who}-${part}`, APPEARS, undefined, lands + PLAY.lands);
  }
  table.poses.walk(`${who}-active`, { from, at, blocks: true, done: raised(`${who}-fighter`) }, [
    {
      seconds: PLAY.seconds,
      ease: ease.glide,
      arc: PLAY.arc,
      x: 0,
      y: -10,
      angle: 0,
      turn: 0,
      scale: PLAY.lift,
    },
    { seconds: PLAY.lands, ease: ease.glide, y: 0, scale: 1 },
  ]);
  table.play("slide", at);
  table.play("place", lands + PLAY.lands * 0.5);
  answer("place", who, lands + PLAY.lands * 0.5);
  const dust = { seconds: 0.5, small: 0.7, large: 1.15, strength: 0.8 };
  flash("dust", lands + PLAY.lands * 0.6, field.x, field.y + 100, dust);
}

/** Returns when it lies there, face up. */
export function playSupport(before: Board, now: Board, who: Who, at: number): number {
  const origin = originOf(before, now, who, now[who].support!.id);
  const from = startOver(origin, placeOf(who, "support"));
  const { seconds, waits, turns, arc, turnArc } = SUPPORT;
  const steps: Leg[] = [{ seconds, ease: ease.glide, arc, x: 0, y: 0, angle: 0, scale: 1 }];
  table.poses.enter(`${who}-support-tag`, APPEARS, { opacity: 0 }, at + seconds);
  table.play("slide", at);
  table.play("place", at + seconds - LANDS);
  if (origin.hidden) {
    table.play("turn", at + seconds + waits);
    steps.push({ seconds: waits }, { seconds: turns, ease: ease.glide, arc: turnArc, turn: 0 });
  }
  const done = raised(`${who}-support`);
  table.poses.walk(`${who}-played`, { from, at, blocks: true, done }, steps);
  return steps.reduce((ends, step) => ends + step.seconds, at);
}

export function charge(before: Board, now: Board, who: Who, at: number): void {
  const { charged } = now[who];
  const last = Math.min(POINTS_SHOWN, charged.length) - 1;
  const home = pointsPlace(who, last);
  const from = startOver(originOf(before, now, who, charged.at(-1)?.id ?? -1), home);
  if (before[who].charged.length >= POINTS_SHOWN) {
    for (let place = 0; place < POINTS_SHOWN - 1; place += 1) {
      const target = pointsPlace(who, place);
      const old = poseOver(pointsPlace(who, place + 1), target);
      table.poses.walk(`${who}-points-${place}`, { from: old, at }, [
        {
          seconds: CHARGE.moves,
          ease: ease.glide,
          x: 0,
          y: 0,
          angle: target.angle,
        },
      ]);
    }
  }
  table.play("slide", at);
  table.play("points", at + CHARGE.seconds - LANDS);
  const done = raised(`${who}-points-pile`);
  const { seconds, arc } = CHARGE;
  const goal = { x: 0, y: 0, angle: home.angle, turn: 0, scale: 1 };
  table.poses.walk(`${who}-points-${last}`, { from, at, blocks: true, done }, [
    { seconds, ease: ease.glide, arc, ...goal },
  ]);
}

/** The hand's new cards come from the deck; one taken back, from where its support was. */
export function drawHand(
  slots: readonly number[],
  side: SideBoard,
  at: number,
  back: number | null,
): void {
  const deck = {
    ...fan.overPlace(topOf("you", "deck", side.deck)),
    turn: BACK,
  };
  if (slots.length > 0) answer("draw", "you", at);
  slots.forEach((slot, order) => {
    const from = back === slot ? fan.overPlace(placeOf("you", "support")) : deck;
    const starts = at + order * DRAW.apart;
    const done = () => fan.landed(slot);
    table.play("draw", starts);
    table.poses.walk(fan.handId(slot), { from, at: starts, blocks: true, keep: true, done }, [
      {
        ...fan.spotOf(slot),
        seconds: DRAW.seconds,
        ease: ease.glide,
        arc: DRAW.arc,
      },
    ]);
  });
}

export function drawRivalHand(first: number, side: SideBoard, at: number): void {
  const deck = {
    ...fan.overRivalPlace(topOf("rival", "deck", side.deck)),
    angle: 90,
  };
  answer("draw", "rival", at);
  for (let place = first; place < Math.min(fan.RIVAL_MOST, side.cards); place += 1) {
    const starts = at + (place - first) * DRAW.apart;
    table.play("draw", starts);
    table.poses.walk(fan.rivalId(place), { from: deck, at: starts, keep: true }, [
      {
        ...fan.overRivalPlace(fan.rivalPlace(place, side.cards)),
        seconds: DRAW.seconds,
        ease: ease.glide,
      },
    ]);
  }
}

/**
 * Sends copies of cards to a side's discard, one after another. They stay on the pile until the last
 * lands or, with `stay`, until the next board. Returns when it ends.
 */
export function throwCards(
  who: Who,
  side: SideBoard,
  cards: readonly Flown[],
  at: number,
  stay = false,
): number {
  const flown = cards.flatMap((card) => {
    const id = loose.take(card.face, side.back, card.from);
    return id === null ? [] : [{ ...card, id }];
  });
  if (flown.length === 0) {
    if (cards.length > 0) keepDiscard(who, undefined);
    return at;
  }
  const top = topOf(who, "discard", side.discard + (stay ? flown.length : 0));
  const landed = () => {
    keepDiscard(who, undefined);
    for (const { id } of flown) loose.giveBack(id);
  };
  flown.forEach(({ id, from, turn = 0, hidden, shade }, order) => {
    const last = order === flown.length - 1;
    const goal = { ...loose.over(id, top), angle: 0, turn: hidden ? BACK : 0 };
    if (shade !== undefined) {
      table.cover(id, "shadow", at, [[LEAVE.seconds, 0]], { from: shade });
    }
    const how = {
      from: { ...loose.over(id, from), turn },
      at: at + order * LEAVE.apart,
      blocks: true,
      keep: true,
      done: last && !stay ? landed : undefined,
    };
    table.poses.walk(id, how, [
      { ...goal, seconds: LEAVE.seconds, ease: ease.glide, arc: LEAVE.arc },
    ]);
  });
  const ends = at + LEAVE.seconds + (flown.length - 1) * LEAVE.apart;
  table.play("slide", at);
  table.play("place", ends - LANDS);
  return ends;
}

/** The discard shows what is left in it when its cards leave for the deck. */
export function uncoverDiscard(who: Who, at: number): void {
  const done = () => keepDiscard(who, undefined);
  table.timeline.add({
    key: `discard ${who}`,
    seconds: at,
    blocks: true,
    done,
  });
}
