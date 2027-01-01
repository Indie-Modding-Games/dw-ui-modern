import * as ease from "../../../parts/motion/ease";
import { countTo, type Who } from "../duel";
import { answer } from "../living/living";
import type { SideBoard } from "./board";
import type { Flown } from "./flows";
import * as loose from "./loose";
import { topOf } from "./places";
import { table } from "./table";

const SHUFFLE = { packets: 3, seconds: 0.26, apart: 0.13, rise: 62, tilt: 7 };
const RETURN = { seconds: 0.5, apart: 0.07, arc: 22 };
const MOST_COPIES = 4;
const APPEAR = 0.01;
const BACK = 180;
const LANDS = 0.06;

/** Packets of the deck come out of it and fall back on top. Returns when the last is down. */
export function shuffle(who: Who, side: SideBoard, at: number): number {
  if (side.deck <= 1) return at;
  const top = topOf(who, "deck", side.deck);
  const away = who === "you" ? -1 : 1;
  const { seconds, apart, rise, tilt } = SHUFFLE;
  let ends = at;
  table.play("shuffle", at);
  answer("shuffle", who, at);
  for (const packet of countTo(SHUFFLE.packets)) {
    const id = loose.take(null, side.back, top);
    if (id === null) continue;
    const rest = { ...loose.over(id, top), turn: BACK };
    const starts = at + packet * apart;
    const angle = packet % 2 === 0 ? tilt : -tilt;
    const how = {
      from: rest,
      at: starts,
      blocks: true,
      done: () => loose.giveBack(id),
    };
    table.poses.walk(id, how, [
      { seconds, ease: ease.sway, y: rest.y + rise * away, angle },
      { seconds, ease: ease.sway, y: rest.y, angle: 0 },
    ]);
    ends = starts + seconds * 2;
  }
  return ends;
}

/** Cards go to the top of a side's deck and turn over on their way. Returns when the last is there. */
export function toDeck(who: Who, side: SideBoard, cards: readonly Flown[], at: number): number {
  const top = topOf(who, "deck", side.deck);
  let ends = at;
  cards.slice(0, MOST_COPIES).forEach(({ face, from, waits }, order) => {
    const id = loose.take(face, side.back, from);
    if (id === null) return;
    const start = {
      ...loose.over(id, from),
      turn: face ? 0 : BACK,
      opacity: waits ? 0 : 1,
    };
    const goal = { ...loose.over(id, top), angle: 0, turn: BACK };
    const starts = at + order * RETURN.apart;
    const how = {
      from: start,
      at: starts,
      blocks: true,
      done: () => loose.giveBack(id),
    };
    table.poses.walk(id, how, [
      { seconds: APPEAR, opacity: 1 },
      { ...goal, seconds: RETURN.seconds, ease: ease.glide, arc: RETURN.arc },
    ]);
    ends = starts + RETURN.seconds;
  });
  table.play("slide", at);
  table.play("place", ends - LANDS);
  return ends;
}

/** Cards from the deck straight to the discard: only the last shows its face, now on top there. */
export function milled(who: Who, was: SideBoard, is: SideBoard, count: number): Flown[] {
  const from = topOf(who, "deck", was.deck);
  const copies = Math.min(MOST_COPIES, count);
  return countTo(copies).map((order) => {
    const last = order === copies - 1;
    return { face: last ? is.trash : null, from, turn: BACK, hidden: !last };
  });
}

/** Cards from the discard back to the deck. */
export function recovered(who: Who, was: SideBoard, count: number): Flown[] {
  const from = topOf(who, "discard", was.discard);
  return countTo(Math.min(MOST_COPIES, count)).map((order) => ({
    face: order === 0 ? was.trash : null,
    from,
    waits: true,
  }));
}
