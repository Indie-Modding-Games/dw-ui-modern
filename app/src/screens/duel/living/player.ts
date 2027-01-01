import { paceNow } from "../../../parts/motion/timeline";
import type { Who } from "../duel";
import { Happenings, type Touched } from "./events";
import { paceOf } from "./lights";
import { type Moment, MOVES } from "./moves";
import { Piece } from "./piece";
import type { EventKind, Row, Scene } from "./scene";
import { Specks } from "./specks";

const SECOND = 1000;
/** The most a drawn frame counts. */
const LONGEST_FRAME = 0.1;
const TIMES = 60;
/** After so many times every piece has moved. */
const ROUND = 6;
const TOUCH_APART = 1;
const LAMP_REACH = 32;
/** Above it the table is the rival's. */
const MIDDLE = 332;

export interface Parts {
  scene: Scene;
  rows: readonly Row[];
  sources: readonly string[];
  pieces: readonly HTMLElement[];
  specks: readonly HTMLElement[];
}

/** How often a piece moves: what only sways less, and least while nothing pushes it. */
function everyOf({ kind, calm }: Piece): number {
  if (kind?.move !== "sway") return 2;
  return calm ? 6 : 3;
}

/** Moves the pieces of a table while it is shown. */
export class Player {
  readonly #scene: Scene;
  readonly #pieces: readonly Piece[];
  readonly #specks: Specks;
  readonly #events = new Happenings();
  readonly #leaders = new Map<string, Piece>();
  readonly #veils: number;
  #frame: number;
  #last: number | null = null;
  #now = 0;
  #flow = 0;
  #turn = 0;
  #touchedAt = -TOUCH_APART;

  constructor({ scene, rows, sources, pieces, specks }: Parts) {
    this.#scene = scene;
    this.#specks = new Specks(scene, sources, specks);
    this.#pieces = rows.map(
      (row, at) => new Piece(pieces[at]!, row, scene.kinds[row.name], at + 1),
    );
    for (const piece of this.#pieces) {
      const { name, number, of } = piece.row;
      if (number !== undefined && !of) this.#leaders.set(`${name}${number}`, piece);
      if (!piece.kind) piece.put({});
    }
    this.#veils = Math.max(0, ...rows.map(({ frame = -1 }) => frame + 1));
    this.#move(ROUND);
    this.#frame = requestAnimationFrame(this.#count);
  }

  stop(): void {
    cancelAnimationFrame(this.#frame);
  }

  add(kind: EventKind, who: Who, touched?: Touched): void {
    this.#specks.answer(this.#events.add(kind, who, this.#now, touched));
  }

  /** What a finger finds at a point of the table; null while the last touch is still felt. */
  touch(x: number, y: number): Touched | null {
    if (this.#now - this.#touchedAt < TOUCH_APART) return null;
    this.#touchedAt = this.#now;
    const touched = this.#under(x, y);
    this.add("touch", touched.y > MIDDLE ? "you" : "rival", touched);
    return touched;
  }

  #under(x: number, y: number): Touched {
    const lamp = this.#scene.lamps.findIndex(
      ([left, top]) => Math.abs(left - x) <= LAMP_REACH && Math.abs(top - y) <= LAMP_REACH,
    );
    if (lamp >= 0) {
      const [left, top] = this.#scene.lamps[lamp]!;
      return { x: left, y: top, lamp: lamp + 1 };
    }
    const piece = this.#pieces.filter((one) => one.awake && one.covers(x, y)).at(-1);
    return piece ? { x: piece.x, y: piece.y, piece } : { x, y };
  }

  readonly #count = (time: number): void => {
    const seconds = this.#last === null ? 0 : (time - this.#last) / SECOND;
    this.#last = time;
    this.#frame = requestAnimationFrame(this.#count);
    const step = Math.min(seconds, LONGEST_FRAME) / paceNow();
    const gone = Math.max(1, Math.round(seconds * TIMES));
    this.#now += step;
    this.#events.forget(this.#now);
    this.#flow += step * paceOf(this.#now, this.#events);
    this.#turn = (this.#turn + gone) % ROUND;
    this.#move(gone);
    this.#specks.tick(this.#now, this.#turn, gone);
  };

  /** Moving a piece is the dearest part of the table, so not all of them move each time. */
  #move(gone: number): void {
    const moment: Moment = {
      now: this.#now,
      events: this.#events,
      flow: this.#flow,
      veils: this.#veils,
      leaders: this.#leaders,
    };
    this.#pieces.forEach((piece, at) => {
      const { kind } = piece;
      if (kind && (at + this.#turn) % everyOf(piece) < gone) {
        MOVES[kind.move](piece, kind, moment);
      }
    });
  }
}
