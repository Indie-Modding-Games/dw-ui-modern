import type { Answer } from "../../contract/names";
import type { EndRow } from "./end-rows";

type Result = Answer<"battle.result">;

const ROWS_SHOWN = 2;
/** What the option that hurries the counting changes. */
const FAST = { delay: 5, points: 5, frames: 20 };

/** The end of a battle: what is still to count and to say. A step is a frame of the original. */
export interface Tally {
  stats: { value: number; gain: number; max: number }[];
  bits: number;
  balance: number;
  /** The money the player has shows once the points are counted. */
  balanceOpen: boolean;
  delay: number;
  points: number;
  bitStep: number;
  waitFrames: number;
  /** The row being written, and how many of its letters show. */
  row: number;
  typed: number;
  /** The first row on screen and how many are written. */
  top: number;
  shown: number;
  typing: boolean;
  wait: number;
}

export type TallyCue = "battle.end_count" | "battle.end_counted";

function typeLetter(tally: Tally, rows: readonly EndRow[]): void {
  const row = rows[tally.row];
  if (!row) return;
  if (tally.typed < row.letters) {
    tally.typed += 1;
    return;
  }
  if (row.waits) tally.wait = tally.waitFrames;
  tally.row += 1;
  tally.typed = 0;
  tally.shown += 1;
}

export function startTally(result: Result, rows: readonly EndRow[], fast: boolean): Tally {
  const raised = result.stats.some(({ gain }) => gain > 0);
  const delay = raised ? result.count_delay_frames : 0;
  const tally: Tally = {
    stats: result.stats.map((stat) => ({ ...stat })),
    bits: result.bits,
    balance: result.money - result.bits,
    balanceOpen: false,
    delay: fast ? Math.floor(delay / FAST.delay) : delay,
    points: fast ? FAST.points : 1,
    bitStep: fast ? Math.max(1, Math.ceil(result.bits / FAST.frames)) : 1,
    waitFrames: result.wait_frames,
    row: 0,
    typed: 0,
    top: 0,
    shown: 0,
    typing: true,
    wait: 0,
  };
  typeLetter(tally, rows);
  typeLetter(tally, rows);
  return tally;
}

export const counting = (tally: Tally): boolean => tally.stats.some(({ gain }) => gain > 0);

export const finished = (tally: Tally, rows: readonly EndRow[]): boolean =>
  !counting(tally) && tally.bits <= 0 && tally.row >= rows.length && tally.wait <= 0;

function count(tally: Tally): TallyCue[] {
  if (tally.delay > 0) {
    tally.delay -= 1;
    return [];
  }
  const stat = tally.stats.find(({ gain }) => gain > 0);
  if (stat) {
    const points = Math.min(tally.points, stat.gain);
    stat.value += points;
    stat.gain -= points;
    return ["battle.end_count"];
  }
  tally.balanceOpen = true;
  if (tally.bits <= 0) return [];
  const bits = Math.min(tally.bitStep, tally.bits);
  tally.bits -= bits;
  tally.balance += bits;
  return tally.bits === 0 ? ["battle.end_count", "battle.end_counted"] : ["battle.end_count"];
}

function say(tally: Tally, rows: readonly EndRow[]): void {
  if (tally.wait > 0) tally.wait -= 1;
  if (rows.length === 0) return;
  if (!tally.typing && tally.wait === 0 && tally.row < rows.length) tally.typing = true;
  if (tally.shown === ROWS_SHOWN) {
    if (tally.wait === 0) {
      tally.top += 1;
      tally.shown -= 1;
    }
  } else if (tally.typing) {
    typeLetter(tally, rows);
    if (tally.wait > 0) tally.typing = false;
  }
}

const copy = (tally: Tally): Tally => ({
  ...tally,
  stats: tally.stats.map((stat) => ({ ...stat })),
});

export function stepTally(last: Tally, rows: readonly EndRow[]): [Tally, TallyCue[]] {
  const tally = copy(last);
  const cues = count(tally);
  say(tally, rows);
  return [tally, cues];
}

/** A press counts what is left at once, or goes on with the text. */
export function pressTally(last: Tally): [Tally, TallyCue[]] {
  const tally = copy(last);
  const cues: TallyCue[] = [];
  if (counting(tally)) {
    for (const stat of tally.stats) {
      stat.value = Math.min(stat.value + stat.gain, stat.max);
      stat.gain = 0;
    }
    tally.delay = 0;
  } else if (tally.bits > 0) {
    tally.balanceOpen = true;
    tally.balance += tally.bits;
    tally.bits = 0;
    cues.push("battle.end_counted");
  }
  if (tally.wait > 0) tally.wait = 0;
  else tally.typing = true;
  return [tally, cues];
}

/** The runs of a row as far as they are written. */
export function writtenOf(tally: Tally, rows: readonly EndRow[], slot: number) {
  const at = tally.top + slot;
  const row = rows[at];
  if (!row || at > tally.row) return [];
  let left = at < tally.row ? row.letters : tally.typed;
  return row.runs.map(({ text, color }) => {
    const letters = [...text];
    const shown = letters.slice(0, Math.max(0, left)).join("");
    left -= letters.length;
    return { text: shown, color };
  });
}
