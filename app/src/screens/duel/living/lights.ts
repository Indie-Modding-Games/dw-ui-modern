import type { Who } from "../duel";
import type { Happenings } from "./events";
import { begun, fades, smooth, TURN, wrap } from "./maths";
import type { Piece } from "./piece";
import type { EventKind, Kind } from "./scene";

type ByAge = (age: number) => number;

/** What each event adds to a lamp of its side. */
const LAMP: Partial<Readonly<Record<EventKind, ByAge>>> = {
  place: (age) => 0.25 * fades(age, 5, 0.5),
  turn: (age) => 0.45 * fades(age, 5, 0.9),
  hit: (age) => -0.5 * Math.exp(-age / 0.16),
  evolve: (age) => 0.9 * fades(age, 5, 1.3),
  knockout: (age) => -0.8 * Math.min(1, age * 3) * Math.exp(-Math.max(0, age - 1.2) / 0.8),
  win: (age) => 0.9 * fades(age, 5, 2.2),
};
/** What a touch leaves of a lamp's light. */
const TOUCHED: Readonly<Record<NonNullable<Kind["touch"]>, ByAge>> = {
  out: (age) => 1 - smooth(0, 0.12, age) * (1 - smooth(1.1, 1.9, age)),
  blink: (age) => ((age > 0.05 && age < 0.75) || (age > 0.9 && age < 1) ? 0.05 : 1),
  flare: (age) => 1 + 0.9 * fades(age, 8, 0.8),
};
const BOTH_SIDES = 0.7;
const OTHER_SIDE = 0.25;

function breath({ dice: [one, two, three] }: Piece, kind: Kind, now: number): number {
  const time = TURN * now;
  const slow = Math.sin(time / 3 + one * 3) + 0.6 * Math.sin(time / 1.1 + two * 3);
  const wild =
    Math.sin(time * 2.3 + three * 3) * Math.sin(time * 3.7 + one * 3) +
    0.6 * Math.sin(time * 6.1 + two * 3);
  return begun(now) * ((kind.breath ?? 0) * slow + (kind.wild ?? 0) * wild);
}

/** How strong the lamp of a piece shines: 1 is the light of the table's picture. */
export function levelOf(piece: Piece, kind: Kind, now: number, events: Happenings): number {
  let level = 1 + breath(piece, kind, now);
  const { side, lamp = 0 } = piece.row;
  for (const event of events.all) {
    const age = now - event.at;
    const mine = side === event.who;
    const adds = LAMP[event.kind];
    if (event.lamp !== undefined && event.lamp === lamp) level *= TOUCHED[kind.touch!](age);
    else if (adds) level += (side === "both" ? BOTH_SIDES : mine ? 1 : OTHER_SIDE) * adds(age);
    if (kind.snuffed && event.kind === "knockout" && mine) {
      const late = age - 0.18 * (lamp % 3);
      level *= 1 - smooth(0, 0.1, late) * (1 - smooth(1.7, 2.3, late));
    }
  }
  return Math.max(0, level);
}

interface RingLight {
  /** The light that runs along the ring: how strong, and the angle from the top where it is. */
  runs?: number;
  at?: number;
  /** The light of the whole ring. */
  all?: number;
}

const RING: Partial<Readonly<Record<EventKind, (age: number, mine: boolean) => RingLight>>> = {
  place: (age, mine) => ({ runs: mine && age < 1.2 ? 1 : 0, at: 4.2 * age }),
  draw: (age, mine) => ({
    runs: mine && age < 1 ? 0.5 : 0,
    at: Math.PI - 3.4 * age,
  }),
  turn: (age, mine) => ({
    runs: mine && age < 1.6 ? 1.1 : 0,
    at: Math.PI - 2.6 * age,
    all: (mine ? 0.5 : -0.25) * fades(age, 5, 0.8),
  }),
  hit: (age, mine) => ({ all: (mine ? 0.9 : 0.15) * fades(age, 14, 0.22) }),
  evolve: (age, mine) =>
    mine
      ? {
          runs: 0.8 * Math.exp(-age / 1.2),
          at: (age * 5) % TURN,
          all: 1.2 * fades(age, 9, 0.9),
        }
      : {},
  knockout: (age, mine) =>
    mine
      ? {
          all: -0.55 * Math.min(1, age * 4) * Math.exp(-Math.max(0, age - 1) / 0.7),
        }
      : {},
  win: (age, mine) => ({
    all: mine
      ? 1.2 * fades(age, 6, 2.2) * (0.6 + 0.4 * Math.cos(age * 7))
      : -0.5 * Math.min(1, age * 3) * Math.exp(-Math.max(0, age - 2) / 1.5),
  }),
};
/** How much of their light the rings' pictures hold. */
const ARC_LIGHT = 1.6;
const RING_SHADE = 0.6;

const apart = (one: number, other: number): number =>
  Math.abs(wrap(one - other + Math.PI, TURN) - Math.PI);

/** The light of a ring at an angle over that of the table's picture, below 0 when it is dimmer. */
function ringAt(who: Who, angle: number, now: number, events: Happenings) {
  const fromTop = apart(angle, Math.PI / 2);
  const way = who === "you" ? -1 : 1;
  const walks = Math.max(0, Math.cos(angle - (way * TURN * now) / 6)) ** 10;
  let [light, whole] = [begun(now) * 0.34 * walks, 0];
  for (const event of events.all) {
    const {
      runs = 0,
      at = 0,
      all = 0,
    } = RING[event.kind]?.(now - event.at, event.who === who) ?? {};
    light += runs * Math.exp(-(((fromTop - at) / 0.5) ** 2));
    whole += all;
  }
  return { light, whole };
}

/** One of the twelve pieces of a ring, which light up one after another. */
export function arcLight({ row }: Piece, now: number, events: Happenings): number {
  const { light, whole } = ringAt(row.side as Who, row.angle ?? 0, now, events);
  return (light + Math.max(0, whole)) / ARC_LIGHT;
}

/** The shade over a whole ring. */
export const ringShade = ({ row }: Piece, now: number, events: Happenings): number =>
  -ringAt(row.side as Who, 0, now, events).whole / RING_SHADE;

/** What hurries mist, water and wheels. */
const HURRY: Partial<Readonly<Record<EventKind, number>>> = {
  place: 1.5,
  turn: 1,
  hit: 4,
  evolve: 4,
  win: 5,
  knockout: -0.8,
};

export function paceOf(now: number, events: Happenings): number {
  let pace = 1;
  for (const { kind, at } of events.all) pace += (HURRY[kind] ?? 0) * Math.exp(-(now - at) / 0.8);
  return Math.max(0.2, pace);
}
