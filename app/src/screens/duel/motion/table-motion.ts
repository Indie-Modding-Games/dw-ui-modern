import * as ease from "../../../parts/motion/ease";
import { isStill } from "../../../parts/motion/timeline";
import type { Who } from "../duel";
import { answer } from "../living/living";
import * as battle from "./battle";
import { type Board, emptyBoard, isSameMoment, numberNow, readBoard, wordNow } from "./board";
import { flowsOf, takenBack } from "./flows";
import * as fan from "./hand-fan";
import * as loose from "./loose";
import * as piles from "./piles";
import { keepDiscard, table } from "./table";
import * as travel from "./travel";

const SIDES: readonly Who[] = ["you", "rival"];
const SLOTS = [0, 1, 2];
const PAGE_OUT = 0.14;
const CHOSEN_STEP = 9;
const ATTACKS_STEP = 14;
/** How much is seen of an attack that was not chosen, as in the style sheet. */
const PASSED = 0.45;
const CURTAIN = { stays: 0.15, opens: 0.35 };
/** What follows a flight starts as it lands. */
const OVERLAP = 0.12;
const NONE = -1;

export const CURTAIN_ID = "curtain";
export const attacksOf = (who: Who): string => `${who}-attacks`;

let now: Board | null = null;
let opening = false;
let spot = "";

/** A new duel: the hands are dealt from two whole decks. */
export function openTable(): void {
  now = null;
  opening = true;
  spot = "";
}

export const boardNow = (): Board | null => now;

export const cursorNow = (): number => (wordNow("spot") === "hand" ? numberNow("spot.slot") : NONE);

/** The table comes out of the dark. Returns when it is there. */
function openCurtain(): number {
  const { stays, opens } = CURTAIN;
  table.held.set(CURTAIN_ID, true);
  const done = () => table.held.set(CURTAIN_ID, undefined);
  table.poses.walk(CURTAIN_ID, { at: stays, done }, [
    { seconds: opens, ease: ease.sway, opacity: 0 },
  ]);
  return stays + opens * 0.6;
}

function putBack(is: Board): void {
  table.timeline.finish();
  loose.giveAllBack();
  battle.reset();
  for (const who of SIDES) {
    keepDiscard(who, undefined);
    for (const part of ["damage", "life", "note", "played"]) table.poses.clear(`${who}-${part}`);
    if (!is[who].support) table.uncover(`${who}-played`);
  }
  table.poses.clear("band");
}

/** A support does its work once it lies there. Returns when. */
function laySupports(before: Board, is: Board): number {
  const laid = SIDES.map((who) =>
    is[who].support && !before[who].support ? travel.playSupport(before, is, who, 0) : 0,
  );
  return Math.max(...laid);
}

function playCreature(before: Board, is: Board, who: Who, at: number): void {
  const [was, side] = [before[who], is[who]];
  if (is.page === "revived" && is.pageSide === who) battle.rise(is, who);
  else if (!side.active) return;
  else if (!was.active) travel.placeCreature(before, is, who, at);
  else if (side.active.id !== was.active.id || side.belowCount !== was.belowCount) {
    battle.evolve(before, is, who);
  }
}

/** What a support changes on a creature runs once the cards are down. */
function changeCreature(before: Board, is: Board, who: Who, at: number): void {
  const [was, side] = [before[who], is[who]];
  const stays = side.active !== null && was.active?.id === side.active.id;
  if (!stays || was.belowCount !== side.belowCount || is.page === "revived") return;
  battle.change(was, side, who, at, is.page === "strike" && side.hpLost > 0);
}

/** Cards between the hands and the piles. Returns when they are down. */
function movePiles(before: Board, is: Board, who: Who, starts: number | null, laid: number) {
  const [was, side] = [before[who], is[who]];
  const { thrown, back } = flowsOf(before, is, who);
  if (thrown.length + back.length > 0) {
    keepDiscard(who, { face: was.trash, count: was.discard });
  }
  const ends = travel.throwCards(who, side, thrown, laid);
  table.count(`${who}-deck-count`, laid, 0.5, was.deck, side.deck);
  if (back.length === 0) return starts === null ? ends : piles.shuffle(who, side, starts);
  if (thrown.length === 0) travel.uncoverDiscard(who, laid);
  return piles.shuffle(who, side, Math.max(ends, piles.toDeck(who, side, back, laid)));
}

function winGems(who: Who, from: number, to: number): void {
  if (to <= from) return;
  table.play("win");
  answer("win", who);
  for (let gem = from; gem < to; gem += 1) {
    table.poses.walk(`${who}-gem-${gem}`, { from: { scale: 0.3 } }, [
      { seconds: 0.3, ease: ease.out, scale: 1.7 },
      { seconds: 0.35, scale: 1 },
    ]);
  }
}

function playSide(before: Board, is: Board, who: Who, starts: number | null, laid: number): number {
  const [was, side] = [before[who], is[who]];
  const at = Math.max(0, movePiles(before, is, who, starts, laid) - OVERLAP);
  playCreature(before, is, who, at);
  if (side.charged.length > was.charged.length) travel.charge(before, is, who, at);
  table.count(`${who}-points`, at + 0.2, 0.4, was.points, side.points);
  winGems(who, was.wins, side.wins);
  return at;
}

function playDraws(before: Board, is: Board, at: number): void {
  const slots = is.hand.flatMap((card, slot) =>
    card && before.hand[slot]?.id !== card.id ? [slot] : [],
  );
  fan.flyOnly(slots);
  fan.drawHand(is.hand, cursorNow());
  travel.drawHand(slots, is.you, at, takenBack(before, is));
  const drawn = Math.min(is.rival.cards, before.rival.deck - is.rival.deck);
  if (drawn > 0) travel.drawRivalHand(is.rival.cards - drawn, is.rival, at);
}

function enterBand(at: number): void {
  table.poses.enter("band", 0.26, { x: -46, opacity: 0 }, at);
  table.poses.enter("band-title", 0.34, { x: -40, opacity: 0 }, at + 0.05);
  table.poses.enter("band-text", 0.34, { x: -40, opacity: 0 }, at + 0.12);
  table.poses.enter("band-icon", 0.34, { scale: 0.6, opacity: 0 }, at + 0.02);
}

/** The page opens once the cards are down, so its band never covers one that flies. */
function playPage(before: Board, is: Board, at: number): void {
  const { page, pageSide: side } = is;
  if (page === "") return;
  if (page === "stage" || page === "rival_turn") {
    answer("turn", page === "stage" ? side : "rival", at);
    return enterBand(at);
  }
  if (page === "strike") battle.strike(before, is, side, at);
  else if (page === "knockout") battle.fall(is, side, at);
  else if (page === "support_failed") battle.fizzle(side, at);
  table.poses.enter(`${side}-note`, 0.2, undefined, page === "strike" ? at : 0);
}

const attackId = (who: Who, slot: number): string => `${who}-attack-${slot}`;
const inwards = (who: Who): number => (who === "you" ? 1 : -1);

function playChoices(before: Board, is: Board): void {
  if (is.choosing === 1 && (before.choosing !== 1 || before.step !== is.step)) {
    table.poses.enter("hint", 0.2);
  }
  if (is.stage !== "battle" || before.stage === "battle") return;
  for (const who of SIDES) {
    for (const slot of SLOTS) {
      const from = { x: 26 * inwards(who), opacity: 0 };
      table.poses.enter(attackId(who, slot), 0.24, from, slot * 0.05);
    }
  }
}

const hasAttacks = (board: Board, who: Who): boolean =>
  board.stage === "battle" && board[who].active !== null;

function bringAttacks(who: Who): void {
  for (const slot of SLOTS) {
    const from = { x: -ATTACKS_STEP * inwards(who), opacity: 0 };
    table.poses.enter(attackId(who, slot), 0.2, from, slot * 0.04);
  }
}

/** A side's attacks go row by row, for a row's own opacity is the one that is drawn. */
function putAttacksAway(before: Board, who: Who): void {
  const { choice } = before[who];
  table.held.set(attacksOf(who), true);
  const done = () => table.held.set(attacksOf(who), undefined);
  for (const slot of SLOTS) {
    const id = attackId(who, slot);
    const opacity = choice >= 0 && choice !== slot ? PASSED : 1;
    const from = { x: table.poses.now(id).x, opacity };
    table.poses.walk(id, { from, done }, [{ seconds: 0.2, opacity: 0 }]);
  }
}

/** The attack a side chose steps towards the other's. */
function stepChoice(is: Board, who: Who, still: boolean): void {
  const choosing = who === "you" && wordNow("button") === "attack";
  for (const slot of SLOTS) {
    const id = attackId(who, slot);
    const chosen = is.stage === "battle" && !choosing && is[who].choice === slot;
    const x = chosen ? CHOSEN_STEP * inwards(who) : 0;
    if (still) table.poses.clear(id);
    else if (table.poses.now(id).x !== x) {
      if (chosen) table.play("step");
      table.poses.walk(id, { keep: chosen }, [{ seconds: 0.2, ease: ease.out, x, opacity: 1 }]);
    }
  }
}

function moveAttacks(before: Board, is: Board, still = false): void {
  for (const who of SIDES) {
    const [had, has] = [hasAttacks(before, who), hasAttacks(is, who)];
    if (still || had === has) stepChoice(is, who, still);
    else if (has) bringAttacks(who);
    else putAttacksAway(before, who);
  }
}

/** The player's own cursor ticks; one that a move of the duel puts elsewhere does not. */
function tickCursor(changed: boolean): void {
  const was = spot;
  const at = wordNow("spot");
  spot = at === "" ? "" : `${at} ${numberNow("spot.slot")}`;
  if (!changed && was !== "" && spot !== "" && spot !== was) table.play("tick");
}

/** After each drawing of the table: what changed since the last one is shown moving there. */
export function followTable(): void {
  const is = readBoard();
  const old = now;
  const changed = old === null || !isSameMoment(old, is);
  const before = old ?? emptyBoard(is);
  const still = isStill();
  if (changed) {
    now = is;
    putBack(is);
  }
  tickCursor(changed);
  if (!changed || still) {
    fan.drawHand(is.hand, cursorNow(), still);
    fan.drawRivalHand(is.rival.cards, still);
    if (still) moveAttacks(before, is, true);
    return;
  }
  travel.remember();
  fan.drawRivalHand(is.rival.cards);
  const laid = laySupports(before, is);
  const starts = opening && before.page === "" ? openCurtain() : null;
  opening = false;
  const at = Math.max(...SIDES.map((who) => playSide(before, is, who, starts, laid)));
  const down = table.timeline.ends();
  for (const who of SIDES) changeCreature(before, is, who, down);
  playDraws(before, is, at);
  playPage(before, is, down);
  moveAttacks(before, is);
  playChoices(before, is);
}

/** The page's words, numbers and band go before the next page comes. */
export function leavePage(done: () => void): void {
  if (isStill()) return done();
  for (const who of SIDES) {
    for (const part of ["note", "damage"]) {
      const fade = { seconds: PAGE_OUT, ease: ease.sway, opacity: 0 };
      table.poses.walk(`${who}-${part}`, { keep: true }, [fade]);
    }
  }
  table.poses.walk("band", { keep: true }, [
    { seconds: PAGE_OUT, ease: ease.into, x: 46, opacity: 0 },
  ]);
  table.timeline.add({ key: "page", seconds: PAGE_OUT, blocks: true, done });
}
