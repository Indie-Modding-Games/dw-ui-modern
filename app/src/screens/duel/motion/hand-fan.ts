import * as ease from "../../../parts/motion/ease";
import type { Pose } from "../../../parts/motion/poses";
import { isStill } from "../../../parts/motion/timeline";
import { countTo } from "../duel";
import type { DuelCardFace } from "../duel-cards";
import { CARD_SHAPE, type Place, poseOver } from "./places";
import { table } from "./table";

type Hand = readonly (DuelCardFace | null)[];

const SLOTS = [0, 1, 2, 3];
export const HAND_WIDTH = 137.3;
const HOME = { x: HAND_WIDTH / 2, y: (HAND_WIDTH * CARD_SHAPE) / 2, width: HAND_WIDTH };
const FAN = {
  middle: 640,
  top: 643.2,
  step: 128.2,
  straightStep: 118.67,
  drop: 4.35,
  angle: 4.2,
  chosen: 598,
  pointed: 14,
};
/** The backs of the rival's hand, spread so a few of them still show round the portrait. */
const RIVAL = {
  left: 597.3,
  span: 184,
  step: 96,
  top: -74.7,
  rise: -6,
  turn: 180,
  fan: -6,
  width: 85.3,
};
const RIVAL_HOME = { x: RIVAL.width / 2, y: (RIVAL.width * CARD_SHAPE) / 2, width: RIVAL.width };
export const RIVAL_MOST = 4;
const NONE = -1;
const NEAR = 0.1;
const GATHERS = 0.24;
const RISES = 0.16;

export const handId = (slot: number): string => `hand-${slot}`;
export const rivalId = (place: number): string => `rival-back-${place}`;

let shown: { hand: Hand; cursor: number } = { hand: [], cursor: NONE };
let pointed = NONE;
let flying = new Set<number>();

const isApart = (one: Pose, other: Pose): boolean =>
  Math.abs(one.x - other.x) + Math.abs(one.y - other.y) > NEAR;

/** The pose of a slot's card, whose own corner is the table's: it closes when one leaves. */
export function spotOf(slot: number): Pose {
  const { hand, cursor } = shown;
  const filled = SLOTS.filter((other) => hand[other]);
  const fromMiddle = filled.filter((other) => other < slot).length - (filled.length - 1) / 2;
  const chosen = slot === cursor;
  const top = chosen ? FAN.chosen : FAN.top + FAN.drop * fromMiddle ** 2;
  return {
    x: FAN.middle + fromMiddle * (chosen ? FAN.straightStep : FAN.step) - HAND_WIDTH / 2,
    y: slot === pointed && !chosen ? top - FAN.pointed : top,
    angle: chosen ? 0 : FAN.angle * fromMiddle,
    scale: 1,
    turn: 0,
    opacity: 1,
  };
}

/** Where a card of the hand is drawn now. */
export function placeNow(slot: number): Place {
  const { x, y, scale, angle } = table.poses.now(handId(slot));
  return { x: x + HOME.x, y: y + HOME.y, width: HOME.width * scale, angle };
}

/** The pose that draws a slot's card over a place of the table. */
export const overPlace = (place: Place): Pose => poseOver(place, HOME);

/** The cards that fly to the hand are not the fan's until they land. */
export function flyOnly(slots: readonly number[]): void {
  flying = new Set(slots);
}

export function landed(slot: number): void {
  flying.delete(slot);
}

function glideTo(id: string, goal: Pose, seconds: number, still: boolean): void {
  if (still || !table.poses.isHeld(id)) {
    table.timeline.stop(id);
    table.poses.put(id, goal);
  } else if (isApart(goal, table.poses.now(id))) {
    table.poses.walk(id, { keep: true }, [{ ...goal, seconds, ease: ease.out }]);
  }
}

function gather(still: boolean): void {
  for (const slot of SLOTS) {
    if (!shown.hand[slot] || flying.has(slot)) continue;
    glideTo(handId(slot), spotOf(slot), slot === shown.cursor ? RISES : GATHERS, still);
  }
}

/** Each card goes to its place in the fan from wherever it is; `still` puts it there. */
export function drawHand(hand: Hand, cursor: number, still = false): void {
  shown = { hand, cursor };
  gather(still);
}

/** The card under the mouse looks out a little; null for none. */
export function point(slot: number | null): void {
  pointed = slot ?? NONE;
  gather(isStill());
}

export function rivalPlace(place: number, count: number): Place {
  const step = Math.min(RIVAL.step, RIVAL.span / Math.max(1, count - 1));
  const fromMiddle = place - (count === 1 ? 1 : (count - 1) / 2);
  return {
    x: RIVAL.left + fromMiddle * step + RIVAL_HOME.x,
    y: RIVAL.top + Math.abs(fromMiddle) * RIVAL.rise + RIVAL_HOME.y,
    width: RIVAL.width,
    angle: RIVAL.turn + fromMiddle * RIVAL.fan,
  };
}

export const overRivalPlace = (place: Place): Pose => poseOver(place, RIVAL_HOME);

export function drawRivalHand(count: number, still = false): void {
  for (const place of countTo(RIVAL_MOST)) {
    if (place >= count) table.poses.clear(rivalId(place));
    else glideTo(rivalId(place), overRivalPlace(rivalPlace(place, count)), GATHERS, still);
  }
}
