import type { Happening, Happenings } from "./events";
import { arcLight, levelOf, ringShade } from "./lights";
import { begun, fades, shake, smooth, TURN, wrap } from "./maths";
import type { Piece } from "./piece";
import type { EventKind, Kind, Move } from "./scene";

/** What the pieces move by: the table's time, which starts at 0, and what happens on it. */
export interface Moment {
  now: number;
  events: Happenings;
  /** How far mist, water and wheels have gone. */
  flow: number;
  /** How many pictures they have. */
  veils: number;
  /** The pieces that others follow, by name and number. */
  leaders: ReadonlyMap<string, Piece>;
}

type Mover = (piece: Piece, kind: Kind, moment: Moment) => void;

const DEGREE = 180 / Math.PI;

const swing = (size: number | undefined, phase: number): number =>
  size === undefined ? 0 : size * Math.sin(phase);
const rise = (age: number, up: number, lasts: number): number => fades(age, 1 / up, lasts);
const hop = (age: number, high: number): number =>
  age > 0 && age < 1 ? -high * 4 * age * (1 - age) : 0;

/**
 * What grows, hangs, floats or lies there: it turns about its root and drifts round its place. A
 * push turns it, sends it away, bends it, squashes it or makes it jump.
 */
const sway: Mover = (piece, kind, { now, events }) => {
  const starts = begun(now);
  const [one, two, three] = piece.dice;
  const phase = (TURN * now) / (kind.period ?? 4) + (kind.wave ? -piece.x / kind.wave : one * 3);
  let angle = starts * swing(kind.turn, phase);
  let x = starts * swing(kind.x, phase * 0.8 + two * 3);
  let y = starts * swing(kind.y, phase * 1.2 + three * 3);
  let [lean, squash] = [0, starts * swing(kind.breath, phase * 1.1)];
  if (kind.spin) angle += kind.spin * (now - 1 + Math.exp(-now));
  angle += piece.kept;
  const { whirl = 0, kick = 0, push = 0, jump = 0, bend = 0, speed = 9 } = kind;
  events.feel(
    piece,
    now,
    (_, age, strength, dx, dy) => {
      const pulse = strength * shake(age, speed, 0.5);
      const away = strength * rise(age, 0.12, 0.7);
      angle += pulse * kick * (two < 0 ? -1 : 1) + strength * whirl * (1 - Math.exp(-age / 0.9));
      x += dx * away * push;
      y += dy * away * push + hop(age / 0.42, strength * jump);
      lean -= dx * away * bend;
      squash += pulse * (kind.squash ?? 0);
    },
    whirl ? (_, strength) => strength * whirl : undefined,
  );
  const dim = kind.blink
    ? starts * kind.blink * Math.max(0, Math.sin((TURN * now) / 2.7 + three * 6)) ** 2
    : 0;
  piece.put({
    x,
    y,
    angle,
    lean,
    wide: 1 - squash / 2,
    high: 1 + squash,
    opacity: 1 - dim,
  });
};

/** A tongue of fire: it stretches and leans, and follows the light of its lamp. */
const flame: Mover = (piece, kind, { now, events }) => {
  const [one, two, three] = piece.dice;
  const time = TURN * now;
  const level = levelOf(piece, kind, now, events);
  const wild = Math.sin(time * 1.9 + one * 9) + 0.7 * Math.sin(time * 3.3 + two * 9);
  const high =
    (1 + begun(now) * (kind.wild_height ?? 0) * wild) *
    (1 + 0.55 * Math.max(-1, Math.min(1.3, level - 1)));
  const lean = begun(now) * (kind.lean ?? 0) * Math.sin(time * 1.3 + three * 5);
  piece.put({
    lean,
    wide: 1 + (1 - high) * 0.25,
    high,
    opacity: smooth(0.05, 0.35, level),
  });
};

/** Cloth that hangs from its top: its foot swings sideways. */
const flag: Mover = (piece, kind, { now, events }) => {
  const { tip: still = 0, kick = 0, period = 1, height = 1 } = kind;
  let tip = begun(now) * still;
  events.feel(piece, now, (_, age, strength) => {
    tip += kick * strength * rise(age, 0.12, 1);
  });
  const phase = (TURN * now) / period + piece.dice[0] * 5;
  piece.put({
    lean: DEGREE * Math.atan((tip * Math.sin(phase)) / height),
    high: 1 - 0.006 * tip * (1 - Math.cos(phase)),
  });
};

const FRIGHT: Partial<Readonly<Record<EventKind, number>>> = {
  hit: 1.3,
  win: 1.4,
  evolve: 1.1,
  touch: 1.5,
  knockout: 0.4,
};
const OTHER_FRIGHT = 0.25;
const SENT = 2.4;
const frightOf = ({ kind }: Happening): number => FRIGHT[kind] ?? OTHER_FRIGHT;

/**
 * Flies a loop that starts and ends where the picture has it, nose first. What frightens it hurries
 * it and pushes it away.
 */
const fly: Mover = (piece, kind, { now, events }) => {
  const { number = 0, period = 1, head = 0, radius = 0, way = 1 } = piece.row;
  const flown = Math.max(0, now - 0.3 - ((0.25 * number) % 1.1));
  let phase = (TURN * (flown - 1.2 * (1 - Math.exp(-flown / 1.2)))) / period + piece.kept;
  let [hurry, x, y] = [0, 0, 0];
  events.feel(
    piece,
    now,
    (event, age, strength, dx, dy) => {
      const fright = strength * frightOf(event);
      phase += fright * SENT * (1 - Math.exp(-age / 0.9));
      hurry += fright * rise(age, 0.1, 0.9);
      const away = fright * (kind.push ?? 0) * rise(age, 0.35, 0.8);
      x += dx * away;
      y += dy * away;
    },
    (event, strength) => strength * frightOf(event) * SENT,
  );
  hurry = Math.min(1, hurry);
  const [noseX, noseY] = [Math.cos(head), -Math.sin(head)];
  const [ahead, aside] = [Math.sin(phase), (1 - Math.cos(phase)) * 0.8 * way];
  piece.awayX = x + radius * (ahead * noseX + aside * noseY);
  piece.awayY = y + radius * (ahead * noseY - aside * noseX);
  const beat = TURN * now * ((kind.beats ?? 0) + 0.25 * piece.dice[1]);
  const wings = begun(now) * (0.5 + 0.5 * hurry) * (1 - Math.cos(beat));
  const lies = 90 - DEGREE * head;
  const size = 1 + 0.06 * hurry;
  piece.put({
    x: piece.awayX,
    y: piece.awayY,
    angle: DEGREE * -way * phase - lies,
    wide: size * (1 - (kind.flap ?? 0) * wings),
    high: size * (1 + 0.05 * wings),
    first: lies,
  });
};

/** The shadow of a piece that leaves its place. */
const follow: Mover = (piece, _, { leaders }) => {
  const leader = leaders.get(`${piece.row.of}${piece.row.number}`);
  piece.put({ x: leader?.awayX, y: leader?.awayY });
};

const lands = (age: number, lasts: number): number => (age > 0 ? 0.03 * shake(age, 18, lasts) : 0);
const HOPS: Partial<Readonly<Record<EventKind, number>>> = {
  evolve: 1,
  win: 3,
};

/**
 * One of the two that watch the duel: it breathes, steps back when its side is hit, hops when it
 * evolves or wins and sinks with its fallen card.
 */
const figure: Mover = (piece, _, { now, events }) => {
  const out = piece.row.side === "you" ? -1 : 1;
  let [x, y] = [0, 0];
  let squash = -0.0035 * begun(now) * (1 - Math.cos((TURN * now) / 3 + (out + 1) * 0.9));
  for (const event of events.all) {
    const age = now - event.at;
    const mine = event.who === piece.row.side;
    const hops = mine ? HOPS[event.kind] : undefined;
    if (event.kind === "hit") {
      x += out * (mine ? 6 : -5) * Math.max(0, shake(age, 9, 0.16));
      squash += (mine ? 0.035 : 0.012) * shake(age, 11, 0.22);
    } else if (event.kind === "knockout" && mine) {
      squash += 0.05 * smooth(0, 0.25, age) * (1 - smooth(1.4, 2.2, age));
    } else if (hops) {
      for (let jump = 0; jump < hops; jump += 1) {
        y += hop((age - 0.1 - jump * 0.42) / 0.36, 9);
        squash += lands(age - 0.46 - jump * 0.42, 0.12);
      }
    } else if (event.piece === piece) {
      y += hop(age / 0.34, 8);
      squash += lands(age - 0.34, 0.13);
    }
  }
  piece.put({ x, y, wide: 1 + squash / 2, high: 1 - squash });
};

/**
 * A lamp has two pictures: what it adds when it shines stronger than in the table's picture, and
 * what it takes away when it goes out.
 */
const lamp: Mover = (piece, kind, { now, events }) => {
  const level = levelOf(piece, kind, now, events);
  piece.put({ opacity: piece.row.up ? level - 1 : 1 - level });
};

/** Mist, water or wheels: a few pictures of them that fade into each other. */
const veil: Mover = (piece, kind, { now, flow, veils }) => {
  const turn = flow / (kind.seconds ?? 1);
  const shows = wrap(Math.floor(turn), veils);
  let seen = 0;
  if (piece.row.frame === shows) seen = 1 - (turn % 1);
  else if (piece.row.frame === (shows + 1) % veils) seen = turn % 1;
  piece.put({ opacity: seen * smooth(0, 2, now) });
};

/** How each kind of piece moves, by itself and when it feels the duel or the finger. */
export const MOVES: Readonly<Record<Move, Mover>> = {
  sway,
  flame,
  flag,
  fly,
  follow,
  figure,
  lamp,
  veil,
  arc: (piece, _, { now, events }) => piece.put({ opacity: arcLight(piece, now, events) }),
  shade: (piece, _, { now, events }) => piece.put({ opacity: ringShade(piece, now, events) }),
};
