import * as ease from "../../../parts/motion/ease";
import type { Pose } from "../../../parts/motion/poses";
import { isStill } from "../../../parts/motion/timeline";
import { countTo, type Who } from "../duel";
import type { DuelCardFace } from "../duel-cards";
import type { Board, SideBoard } from "./board";
import { placeNow } from "./hand-fan";
import { type Place, placeOf, POINTS_SHOWN, pointsPlace, poseOver, topOf } from "./places";
import { boardNow, cursorNow } from "./table-motion";
import { table } from "./table";

const CLOSER = { x: 366.7, y: 352.4, width: 293.3 };
const LOOK = { opens: 0.34, closes: 0.26, arc: 16, panel: 0.22, turns: 0.18, waits: 0.45 };
const WINDOW = { opens: 0.24, closes: 0.18 };
const LAID = { seconds: 0.26, apart: 0.014 };
const WORDS = ["detail-panel", "detail-keys"];
export const DETAIL = "detail";
export const SHADE = "shade";
const SLOTS = [0, 1, 2, 3];
const SIDES: readonly Who[] = ["you", "rival"];

export const deckId = (at: number): string => `deck-${at}`;
export const DECK_GRID = { columns: 10, left: 60, top: 76, across: 117.5, down: 170, width: 104 };

const ZONES = ["active", "played", "points", "below", "discard"] as const;
type Zone = (typeof ZONES)[number];

const inZone: Readonly<Record<Zone, (side: SideBoard) => DuelCardFace | null | undefined>> = {
  active: (side) => side.active,
  played: (side) => side.support,
  points: (side) => side.charged.at(-1),
  below: (side) => side.below[0],
  discard: (side) => side.trash,
};

const placeIn: Readonly<Record<Zone, (who: Who, side: SideBoard) => Place>> = {
  active: (who) => placeOf(who, "field"),
  played: (who) => placeOf(who, "support"),
  points: (who, side) => pointsPlace(who, Math.min(POINTS_SHOWN, side.charged.length) - 1),
  below: (who) => placeOf(who, "field"),
  discard: (who, side) => topOf(who, "discard", side.discard),
};

let pressed = "";

/** Keeps which card of the table was pressed to be looked at. */
export function lookedAt(action: string): void {
  if (action.startsWith("look:")) pressed = action;
}

/** Where a card of the zone lies, when it is the one asked for. */
function zoneOf(board: Board, zone: Zone, who: Who, card: number): Place | null {
  return inZone[zone](board[who])?.id === card ? placeIn[zone](who, board[who]) : null;
}

/** Where the table shows a card: the one that was pressed, then the hand, then the rest. */
function onTable(card: number): Place | null {
  const board = boardNow();
  if (!board) return null;
  const [, zone, side] = pressed.split(":");
  const first = ZONES.find((name) => name === zone);
  const place = first && zoneOf(board, first, side === "0" ? "you" : "rival", card);
  if (place) return place;
  const slot = [cursorNow(), ...SLOTS].find((at) => board.hand[at]?.id === card);
  if (slot !== undefined) return placeNow(slot);
  const places = ZONES.flatMap((name) => SIDES.map((who) => zoneOf(board, name, who, card)));
  return places.find((found) => found !== null) ?? null;
}

function inDeck(at: number): Place {
  const { columns, left, top, across, down, width } = DECK_GRID;
  return {
    x: left + (at % columns) * across + width / 2,
    y: top + Math.floor(at / columns) * down + width * 0.68,
    width,
    angle: 0,
  };
}

/** The closer look over a card's place; without one, a little lower. */
const over = (place: Place | null): Partial<Pose> =>
  place ? poseOver(place, CLOSER) : { y: 30, scale: 0.9, opacity: 0 };

export interface Look {
  card: number;
  /** Its place among the cards that can be turned to. */
  at: number;
  count: number;
  /** Whether it is one of the deck's. */
  deck: boolean;
}

const lookPlace = ({ card, at, deck }: Look): Place | null => (deck ? inDeck(at) : onTable(card));

function flyOut(look: Look): void {
  table.held.set(DETAIL, undefined);
  table.play("look_open");
  const home = { x: 0, y: 0, angle: 0, scale: 1, opacity: 1 };
  table.poses.walk("detail-card", { from: over(lookPlace(look)) }, [
    { seconds: LOOK.opens, ease: ease.glide, arc: LOOK.arc, ...home },
  ]);
  for (const id of WORDS) {
    table.poses.enter(id, LOOK.panel, { x: 34, opacity: 0 }, LOOK.opens * LOOK.waits);
  }
}

function flyBack(look: Look): void {
  table.play("look_close");
  table.held.set(DETAIL, true);
  for (const id of WORDS) {
    const fade = { seconds: LOOK.closes * 0.6, ease: ease.out, opacity: 0 };
    table.poses.walk(id, { keep: true }, [fade]);
  }
  const done = () => {
    table.held.set(DETAIL, undefined);
    for (const id of WORDS) table.poses.clear(id);
  };
  table.poses.walk("detail-card", { done }, [
    { ...over(lookPlace(look)), seconds: LOOK.closes, ease: ease.glide, arc: LOOK.arc },
  ]);
}

function turnTo(was: Look, is: Look): void {
  const onwards = is.at === (was.at + 1) % Math.max(1, is.count);
  table.play("turn");
  table.poses.walk("detail-card", { from: { x: onwards ? 26 : -26, opacity: 0.2 } }, [
    { seconds: LOOK.turns, ease: ease.out, x: 0, opacity: 1 },
  ]);
}

/** The closer look comes out of the card it shows, turns, and goes back into it. */
export function changeLook(was: Look | null, is: Look | null): void {
  if (isStill() || was?.card === is?.card) return;
  if (is && was) turnTo(was, is);
  else if (is) flyOut(is);
  else if (was) flyBack(was);
  if (was) pressed = "";
}

/** A window over the table, or the shade behind it, comes or goes. */
export function changeCover(id: string, on: boolean): void {
  if (isStill()) return;
  if (id !== SHADE) table.play(on ? "look_open" : "look_close");
  if (!on) return table.leave(id, WINDOW.closes);
  table.poses.enter(id, WINDOW.opens, { opacity: 0, ...(id !== SHADE && { y: 18, scale: 0.95 }) });
}

/** The deck's cards are laid down one after another. */
export function layDeck(count: number): void {
  if (isStill()) return;
  table.play("shuffle");
  for (const at of countTo(count)) {
    const from = { y: 34, scale: 0.92, opacity: 0 };
    table.poses.enter(deckId(at), LAID.seconds, from, at * LAID.apart);
  }
}
