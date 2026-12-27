import * as ease from "../../../parts/motion/ease";
import type { Pose } from "../../../parts/motion/poses";
import { isStill } from "../../../parts/motion/timeline";
import type { DeckCard } from "../deck-cards";
import {
  builder,
  CHOSEN,
  drawn,
  type DrawnCard,
  FLIGHTS,
  NOTE,
  ownedId,
  pairId,
  stackId,
  VEIL,
  WINDOW,
} from "./builder";
import { FLIGHT, fly, type Spot } from "./flights";

const SHOWN = 10;
const STACKS = 30;
const PAIRS = 3;
const CARD_SHAPE = 1.36;
/** Where each group of places starts on the stage, a window's frame included. */
const CORNERS = { owned: [0, 0], stack: [709, 15], chosen: [17, 501] } as const;
const GLIDE = 0.24;
const PAGE = { seconds: 0.2, apart: 0.018, side: 22, rises: 8 };
const CHOSEN_ENTERS = { seconds: 0.16, side: 8, opacity: 0.4, apart: 0.03 };
const WINDOW_LASTS = 0.16;
const LANDS = { scale: 1.05, seconds: 0.12 };
/** The sound of a card put down comes a little before it lies. */
const EARLY = 0.05;
/** Where a card goes that has no place among the ones owned. */
const NOWHERE = 90;

/** What the game says, besides the cards that are drawn. */
export interface Told {
  deck: number;
  decks: number;
  first: number;
  picked: number;
  dialog: string;
  note: string;
  cursor: string;
}

interface Stack extends Spot {
  id: string;
  card: DeckCard;
}

interface View extends Told {
  owned: ReadonlyMap<number, Spot>;
  /** The cards owned that show, in order. */
  list: string;
  stacks: ReadonlyMap<number, Stack>;
}

let last: View | null = null;
/** The flight that brings the first copy of a new stack. */
const lands = new Map<number, string>();

const countTo = (count: number): number[] => Array.from({ length: count }, (_, at) => at);

function spotOf(group: keyof typeof CORNERS, { left, top, width }: DrawnCard): Spot {
  const [x, y] = CORNERS[group];
  return { x: x + left + width / 2, y: y + top + (width * CARD_SHAPE) / 2, width };
}

function read(told: Told): View {
  const owned = new Map<number, Spot>();
  const stacks = new Map<number, Stack>();
  for (const slot of countTo(SHOWN)) {
    const one = drawn.get(ownedId(slot));
    if (one) owned.set(one.card.id, spotOf("owned", one));
  }
  for (const slot of countTo(STACKS)) {
    const id = stackId(slot);
    const one = drawn.get(id);
    if (one) stacks.set(one.card.id, { ...spotOf("stack", one), id, card: one.card });
  }
  return { ...told, owned, list: [...owned.keys()].join(" "), stacks };
}

/** Where a card is when it is not in the deck: with the cards owned, or else the chosen one. */
function outside(now: View, card: number): Spot | undefined {
  const chosen = drawn.get(CHOSEN);
  return (
    now.owned.get(card) ?? (now.picked === card && chosen ? spotOf("chosen", chosen) : undefined)
  );
}

/** The cards of which one deck has more copies than the other, and how many more in all. */
function moreIn(deck: View["stacks"], than: View["stacks"]): { cards: number[]; copies: number } {
  const cards: number[] = [];
  let copies = 0;
  for (const [id, { card }] of deck) {
    const more = card.copies - (than.get(id)?.card.copies ?? 0);
    if (more <= 0) continue;
    cards.push(id);
    copies += more;
  }
  return { cards: cards.sort((a, b) => a - b), copies };
}

/** A stack whose first copy is still in the air stays out of sight until it lands. */
function hold(id: string, seconds: number): void {
  builder.timeline.add({
    key: id,
    seconds,
    step: () => builder.poses.put(id, { opacity: 0 }),
    done: () =>
      builder.poses.walk(id, { from: { scale: LANDS.scale } }, [
        { seconds: LANDS.seconds, ease: ease.out, scale: 1 },
      ]),
  });
}

/** The stacks go from where they were drawn to their new places. */
function makeRoom(old: View, now: View, held: ReadonlyMap<string, Pose>): void {
  for (const [card, stack] of now.stacks) {
    const before = old.stacks.get(card);
    const left = builder.timeline.left(lands.get(card) ?? "");
    if (left > 0) {
      hold(stack.id, left);
    } else if (before) {
      const was = held.get(before.id)!;
      const x = before.x + was.x - stack.x;
      const y = before.y + was.y - stack.y;
      if (Math.abs(x) + Math.abs(y) <= 0.5) continue;
      const from = { x, y, scale: (before.width / stack.width) * was.scale };
      const home = { seconds: GLIDE, ease: ease.out, x: 0, y: 0, scale: 1 };
      builder.poses.walk(stack.id, { from }, [home]);
    } else {
      builder.poses.enter(stack.id, GLIDE);
    }
  }
}

function trade(old: View, now: View, gained: readonly number[], lost: readonly number[]): void {
  let at = 0;
  for (const card of gained) {
    const from = outside(now, card);
    const stack = now.stacks.get(card)!;
    const to = () => last?.stacks.get(card) ?? stack;
    const flight = from ? fly(stack.card, { from, to, at }) : null;
    if (flight === null) continue;
    if (!old.stacks.has(card)) lands.set(card, flight);
    builder.play("slide", at);
    builder.play("place", at + FLIGHT.seconds - EARLY);
    at += FLIGHT.apart;
  }
  for (const card of lost) {
    const from = old.stacks.get(card)!;
    const home = outside(now, card) ?? { x: from.x - NOWHERE, y: from.y, width: from.width };
    if (fly(from.card, { from, to: () => home, at, leaves: true }) === null) continue;
    builder.play("slide", at);
    at += FLIGHT.apart;
  }
}

/** What the stacks were drawn with, for they start from there; then none of them moves. */
function halt(): ReadonlyMap<string, Pose> {
  const held = new Map<string, Pose>();
  for (const id of countTo(STACKS).map(stackId)) {
    held.set(id, builder.poses.now(id));
    builder.timeline.stop(id);
    builder.poses.clear(id);
  }
  return held;
}

function deal(ids: readonly string[], from: Partial<Pose>): void {
  ids.forEach((id, place) => builder.poses.enter(id, PAGE.seconds, from, place * PAGE.apart));
}

const dealOwned = (now: View, from: Partial<Pose>) =>
  deal(countTo(now.owned.size).map(ownedId), { ...from, opacity: 0 });

function dealDeck(now: View): void {
  lands.clear();
  deal(countTo(now.stacks.size).map(stackId), { y: -10, opacity: 0 });
  builder.play("shuffle");
}

function showOwned(old: View, now: View): void {
  if (now.list === old.list) return;
  const side = Math.sign(now.first - old.first) * PAGE.side;
  dealOwned(now, { x: 0, y: side === 0 ? PAGE.rises : side });
  builder.play("slide");
}

function showPicked(old: View, now: View): void {
  if (now.picked === old.picked || now.picked < 0) return;
  const { seconds, side, opacity, apart } = CHOSEN_ENTERS;
  builder.poses.enter(CHOSEN, seconds, { x: -side, opacity });
  for (const slot of countTo(PAIRS)) {
    const id = pairId(slot);
    if (drawn.has(id)) builder.poses.enter(id, seconds, { x: side, opacity }, slot * apart);
  }
}

function showWindows(old: View, now: View): void {
  if (now.dialog !== old.dialog) {
    const opens = now.dialog !== "";
    if (opens) {
      builder.poses.enter(VEIL, WINDOW_LASTS, { opacity: 0 });
      builder.poses.enter(WINDOW, WINDOW_LASTS, { y: 12, scale: 0.97, opacity: 0 });
    } else {
      builder.leave(VEIL, WINDOW_LASTS);
      builder.leave(WINDOW, WINDOW_LASTS);
    }
    builder.play(opens ? "look_open" : "look_close");
  }
  if (now.note !== old.note && now.note !== "") {
    builder.poses.enter(NOTE, WINDOW_LASTS, { y: 10, opacity: 0 });
  }
}

/** The builder opens: its cards are dealt. */
export function openDeck(told: Told): void {
  builder.timeline.finish();
  lands.clear();
  last = read(told);
  if (isStill()) return;
  builder.open();
  dealOwned(last, { y: 14 });
  dealDeck(last);
}

/** After each drawing: plays what is different from the one before. */
export function followDeck(told: Told): void {
  const old = last;
  const now = read(told);
  last = now;
  if (old === null || isStill()) {
    builder.timeline.finish();
    lands.clear();
    return;
  }
  const held = halt();
  const gained = moreIn(now.stacks, old.stacks);
  const lost = moreIn(old.stacks, now.stacks);
  const copies = gained.copies + lost.copies;
  if (now.deck !== old.deck || now.decks !== old.decks || copies > FLIGHTS) {
    dealDeck(now);
  } else {
    trade(old, now, gained.cards, lost.cards);
    makeRoom(old, now, held);
  }
  showOwned(old, now);
  showPicked(old, now);
  showWindows(old, now);
  if (now.cursor !== old.cursor && copies === 0 && now.list === old.list) builder.play("tick");
}
