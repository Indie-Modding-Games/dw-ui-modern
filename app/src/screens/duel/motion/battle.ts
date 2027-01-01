import * as ease from "../../../parts/motion/ease";
import type { Leg, Walk } from "../../../parts/motion/poses";
import { countTo, type Who } from "../duel";
import { answer, windup } from "../living/living";
import type { Board, SideBoard } from "./board";
import { flash } from "./effects";
import type { Flown } from "./flows";
import * as loose from "./loose";
import { type Place, placeOf, poseOver, topOf } from "./places";
import { table } from "./table";
import { originOf, raised, startOver, throwCards } from "./travel";

/** Of the forms a creature had, at most these show under it. */
export const MOST_BELOW = 2;
export const LIFE_WIDTH = 158.7;

const CONTACT = { x: 640, y: 330, off: 46 };
const CLASH = { back: 0.16, lunge: 0.15, home: 0.42, reach: 96 };
const MEND = 0.45;
const LOST = { seconds: 0.5, waits: 0.35 };
const COUNTS = 0.4;
const EVOLVE = { gathers: 0.34, turns: 0.2, opens: 0.24, lands: 0.2 };
const JOINS = { seconds: 0.46, melts: 0.2, arc: 26, meets: 0.36 };
const FALLEN = {
  shade: 0.6,
  darkens: 0.3,
  leans: 0.34,
  lies: 0.12,
  scale: 0.97,
};
const BLINK = 0.01;
const ON_EDGE = 89;
const SLOTS = [0, 1, 2];

const shownBelow = (side: SideBoard): number[] => countTo(Math.min(MOST_BELOW, side.belowCount));
const otherOf = (who: Who): Who => (who === "you" ? "rival" : "you");

export function reset(): void {
  for (const who of ["you", "rival"] as const) {
    for (const part of ["active", "life", "below-0", "below-1"]) {
      table.poses.hide(`${who}-${part}`, false);
    }
    table.uncover(`${who}-active`);
  }
}

/** The card it turns into flies onto the creature and melts in its light. Returns when that starts. */
function join(before: Board, now: Board, who: Who, field: Place): number {
  const { active, back, belowCount } = now[who];
  if (belowCount <= before[who].belowCount) return 0;
  const card = loose.take(active, back, field);
  if (card === null) return 0;
  const origin = originOf(before, now, who, active!.id);
  const from = startOver(origin, { x: 0, y: 0, width: field.width });
  const { seconds, melts, arc, meets } = JOINS;
  table.poses.walk(card, { from, blocks: true, done: () => loose.giveBack(card) }, [
    {
      seconds,
      ease: ease.glide,
      arc,
      x: field.x,
      y: field.y - 6,
      angle: 0,
      turn: 0,
      scale: 1.02,
    },
    { seconds: melts, y: field.y, scale: 0.86, opacity: 0 },
  ]);
  table.play("slide");
  table.cover(card, "light", meets, [[seconds - meets, 0.8]], { keep: true });
  return meets;
}

function turnOld(before: Board, now: Board, who: Who, field: Place, starts: number): void {
  const old = before[who].active && loose.take(before[who].active, now[who].back, field);
  if (!old) return;
  const { gathers, turns } = EVOLVE;
  const from = loose.over(old, field);
  const lights = 0.06;
  table.cover(old, "light", starts + lights, [[gathers + turns - lights, 0.95]]);
  table.poses.walk(old, { from, at: starts, blocks: true, done: () => loose.giveBack(old) }, [
    { seconds: gathers, y: from.y - 12, scale: from.scale * 1.04 },
    { seconds: turns, ease: ease.into, turn: ON_EDGE },
  ]);
}

export function evolve(before: Board, now: Board, who: Who): void {
  const field = placeOf(who, "field");
  const { gathers, turns, opens, lands } = EVOLVE;
  const starts = join(before, now, who, field);
  const turned = starts + gathers + turns;
  table.play("evolve", starts + gathers * 0.5);
  answer("evolve", who, starts + gathers * 0.5);
  flash("light", starts, field.x, field.y, {
    seconds: gathers + turns + opens + 0.5,
    rise: 0.45,
    small: 0.5,
    large: 1.9,
    spin: 24,
  });
  turnOld(before, now, who, field, starts);
  const shine = [
    [BLINK, 0.95],
    [opens + 0.3, 0],
  ] as const;
  table.cover(`${who}-active`, "light", turned, shine);
  flash("ring", turned + 0.06, field.x, field.y, {
    seconds: 0.6,
    small: 0.5,
    large: 1.8,
  });
  const from = { turn: -ON_EDGE, y: -12, scale: 1.04, opacity: 0 };
  table.poses.walk(`${who}-active`, { from, at: turned, blocks: true }, [
    { seconds: BLINK, opacity: 1 },
    { seconds: opens, ease: ease.out, turn: 0 },
    { seconds: lands, y: 0, scale: 1 },
  ]);
  for (const place of shownBelow(now[who])) {
    const under = { x: who === "you" ? 5 : -5, y: -4, opacity: 0 };
    table.poses.enter(`${who}-below-${place}`, 0.3, under, turned + opens);
  }
}

/** The life runs to its new value; the light part shows a moment longer what was lost. */
function runLife(who: Who, side: SideBoard, from: number, to: number, at: number): void {
  const full = Math.max(1, side.hpFull);
  const [before, left] = [Math.min(1, from / full), Math.min(1, to / full)];
  const slide = (part: string, seconds: number, waits: number) =>
    table.timeline.add({
      key: `${who} ${part}`,
      at: at + waits,
      seconds,
      step: (time) => {
        const share = before + (left - before) * ease.both(time / seconds);
        const width = `${(LIFE_WIDTH * share).toFixed(1)}px`;
        table.poses.element(`${who}-${part}`)?.style.setProperty("width", width);
      },
    });
  const struck = side.hpLost > 0 && to < from;
  slide("life-now", MEND, 0);
  slide("life-before", struck ? LOST.seconds : MEND, struck ? LOST.waits : 0);
  table.count(`${who}-hp`, at, MEND, from, to);
}

/** What changes on a creature that stays, other than by a strike on it. */
export function change(was: SideBoard, is: SideBoard, who: Who, at: number, struck: boolean): void {
  let changed = !struck && was.hp !== is.hp;
  if (changed) runLife(who, is, was.hp, is.hp, at);
  for (const slot of SLOTS) {
    const [from, to] = [was.active!.attacks[slot]!, is.active!.attacks[slot]!];
    changed ||= from !== to;
    table.count(`${who}-attack-${slot}-value`, at, COUNTS, from, to);
  }
  if (!changed || struck) return;
  const shine = [
    [0.12, 0.32],
    [0.36, 0],
  ] as const;
  table.cover(`${who}-active`, "light", at, shine);
}

function showDamage(who: Who, at: number): void {
  const from = { scale: 0.4, y: 24, opacity: 0 };
  table.poses.walk(`${who}-damage`, { from, at, keep: true }, [
    { seconds: 0.2, ease: ease.settle, scale: 1.06, y: 0, opacity: 1 },
    { seconds: 0.18, scale: 1, y: -6 },
  ]);
}

/** The forms under a creature go with it. */
function walkWhole(who: Who, side: SideBoard, how: Walk, steps: readonly Leg[]): void {
  for (const place of shownBelow(side)) {
    table.poses.walk(`${who}-below-${place}`, { at: how.at }, steps);
  }
  table.poses.walk(`${who}-active`, how, steps);
}

function shake(who: Who, side: SideBoard, away: number, at: number): void {
  walkWhole(who, side, { at, blocks: true }, [
    { seconds: 0.07, ease: ease.out, x: 24 * away, angle: 4 * away },
    { seconds: 0.11, ease: ease.sway, x: -9 * away, angle: -2 * away },
    { seconds: 0.11, ease: ease.sway, x: 5 * away, angle: away },
    { seconds: 0.14, ease: ease.sway, x: 0, angle: 0 },
  ]);
  const shine = [
    [0.04, 0.6],
    [0.22, 0],
  ] as const;
  table.cover(`${who}-active`, "light", at, shine);
}

/** What a support gave the struck creature before the strike shows first. Returns when it is there. */
function mend(was: SideBoard, is: SideBoard, who: Who, at: number): number {
  const whole = is.hp + is.hpLost;
  const stays = is.active !== null && was.active?.id === is.active.id;
  if (is.hpLost <= 0 || !stays || was.hp === whole) return at;
  runLife(who, is, was.hp, whole, at);
  const { x, y } = placeOf(who, "field");
  const look = {
    seconds: 0.6,
    rise: 0.4,
    small: 0.6,
    large: 1.4,
    strength: 0.5,
    spin: 12,
  };
  flash("light", at, x, y, look);
  return at + MEND;
}

export function strike(before: Board, now: Board, who: Who, starts: number): void {
  const struck = otherOf(who);
  const side = now[struck];
  const mended = mend(before[struck], side, struck, starts);
  const at = mended + (side.hpLost > 0 ? windup() : 0);
  const towards = who === "you" ? 1 : -1;
  const hit = at + CLASH.back + CLASH.lunge;
  walkWhole(who, now[who], { at, blocks: true, done: raised(`${who}-fighter`) }, [
    {
      seconds: CLASH.back,
      ease: ease.out,
      x: -16 * towards,
      angle: -2.5 * towards,
    },
    {
      seconds: CLASH.lunge,
      ease: ease.into,
      x: CLASH.reach * towards,
      y: -8,
      angle: 5 * towards,
    },
    { seconds: CLASH.home, x: 0, y: 0, angle: 0 },
  ]);
  table.play("step", at + CLASH.back);
  if (side.hpLost <= 0) return;
  table.play("hit", hit);
  answer("hit", struck, hit);
  const [x, y] = [CONTACT.x + CONTACT.off * towards, CONTACT.y];
  const angle = 12 * towards;
  const burst = {
    seconds: 0.42,
    rise: 0.2,
    small: 0.35,
    large: 1.35,
    angle,
    spin: 10 * towards,
  };
  flash("burst", hit - 0.02, x, y, burst);
  flash("ring", hit, x, y, {
    seconds: 0.5,
    small: 0.3,
    large: 1.6,
    strength: 0.8,
  });
  shake(struck, side, towards, hit);
  const lose = (from: number) => runLife(struck, side, side.hp + side.hpLost, side.hp, from);
  // The same bar cannot wait for the blow while it is still being mended.
  if (mended === starts) lose(hit);
  else
    table.timeline.add({
      key: `${struck} loses`,
      at: hit,
      seconds: 0,
      done: () => lose(0),
    });
  showDamage(struck, hit);
}

/** The fallen creature and the forms under it go to the discard, the creature on top of them. */
function carryOff(side: SideBoard, who: Who, angle: number): void {
  const field = { ...placeOf(who, "field"), angle };
  const width = field.width * FALLEN.scale;
  const cards: Flown[] = shownBelow(side)
    .reverse()
    .map((place) => {
      table.poses.hide(`${who}-below-${place}`, true);
      return {
        face: side.below[place] ?? null,
        from: { ...field, width, y: field.y + 18 },
      };
    });
  const from = { ...field, width, y: field.y + 14 };
  cards.push({ face: side.active, from, shade: FALLEN.shade });
  throwCards(who, side, cards, 0, true);
}

export function fall(now: Board, who: Who, at: number): void {
  const side = now[who];
  const angle = who === "you" ? -5 : 5;
  const { shade, darkens, leans, lies, scale } = FALLEN;
  table.play("knockout", at);
  answer("knockout", who, at);
  table.cover(`${who}-active`, "shadow", at, [[darkens, shade]], {
    keep: true,
  });
  table.poses.walk(`${who}-life`, { at, keep: true }, [{ seconds: 0.25, opacity: 0 }]);
  const gone = () => {
    table.poses.hide(`${who}-active`, true);
    table.poses.hide(`${who}-life`, true);
    carryOff(side, who, angle);
  };
  walkWhole(who, side, { at, blocks: true, done: gone }, [
    { seconds: leans, y: 14, angle, scale },
    { seconds: lies },
  ]);
}

export function rise(now: Board, who: Who): void {
  const field = placeOf(who, "field");
  const from = poseOver(topOf(who, "discard", now[who].discard), field);
  const id = `${who}-active`;
  table.poses.walk(id, { from, blocks: true, done: raised(`${who}-fighter`) }, [
    { seconds: 0.56, ease: ease.glide, arc: 30, x: 0, y: -10, scale: 1.05 },
    { seconds: 0.2, y: 0, scale: 1 },
  ]);
  table.play("evolve", 0.24);
  answer("evolve", who, 0.24);
  table.play("place", 0.68);
  const shine = [
    [0.2, 0.7],
    [0.4, 0],
  ] as const;
  table.cover(id, "light", 0.3, shine);
  const look = { seconds: 0.9, rise: 0.4, small: 0.6, large: 1.7, spin: 20 };
  flash("light", 0.3, field.x, field.y, look);
  table.count(`${who}-hp`, 0.5, COUNTS, 0, now[who].hp);
}

/** A support that does nothing shakes and stays in the dark until it goes. */
export function fizzle(who: Who, at: number): void {
  const id = `${who}-played`;
  table.play("slide", at);
  table.cover(id, "shadow", at + 0.1, [[0.3, 0.65]], { keep: true });
  const shakes = [
    [0.08, -5],
    [0.1, 5],
    [0.1, -3],
    [0.12, 0],
  ] as const;
  const steps = shakes.map(([seconds, x]) => ({ seconds, ease: ease.sway, x }));
  table.poses.walk(id, { at, blocks: true }, steps);
}
