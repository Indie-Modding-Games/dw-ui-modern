import { paceNow } from "../../../parts/motion/timeline";
import { SIDE, tellDuel, type Who } from "../duel";
import { numberNow, placesNow } from "../motion/board";
import type { Touched } from "./events";
import { DP } from "./piece";
import type { EventKind, Row, Scene } from "./scene";

/** A live creature starts its attack this long before its card does. */
const WINDUP = 0.3;
const SECOND = 1000;

function liveRow(row: Row, at: string, source: string): Row {
  const number = (name: "left" | "top" | "width" | "height") =>
    placesNow(`side.<n>.figure.${name}`).number(at);
  return {
    ...row,
    left: number("left"),
    top: number("top"),
    width: number("width"),
    height: number("height"),
    name: "live",
    turnX: 0,
    turnY: 0,
    live: source,
  };
}

/**
 * The two creatures of a living table. Where the game draws one live, its picture takes the place of
 * the painted piece, and the game hears what happens on the table so that both act it out.
 */
export class Figures {
  readonly rows: readonly Row[];
  /** The painted place of each live creature, which is where a finger finds it. */
  readonly #live = new Map<Who, Row>();
  /** Whether they have already heard of the win that ends the duel. */
  #told = false;

  constructor(scene: Scene) {
    const sources = placesNow("side.<n>.figure");
    this.rows = scene.pieces.flatMap((row) => {
      if (row.name !== "figure" && row.name !== "behind") return [row];
      const side = row.side as Who;
      const source = sources.text(`${SIDE[side]}`);
      // What the painted creature and its shadow hide, for a live one only.
      if (row.name === "behind") return source === "" ? [] : [row];
      if (source === "") return [row];
      this.#live.set(side, row);
      return [liveRow(row, `${SIDE[side]}`, source)];
    });
  }

  ready(): void {
    if (this.#live.size > 0) tellDuel("figures_ready");
  }

  get windup(): number {
    return this.#live.size > 0 ? WINDUP : 0;
  }

  /**
   * The knockout that ends the duel is already the win, which comes too late for the creatures: the
   * box of the end covers the table soon after. Any other win is only a point.
   */
  answer(kind: EventKind, who: Who, seconds: number): void {
    if (!this.#live.has(who)) return;
    const needed = numberNow("wins_needed");
    const wins = (side: Who) => placesNow("side.<n>.wins").number(`${SIDE[side]}`);
    const other = who === "you" ? "rival" : "you";
    if (kind === "knockout" && wins(other) + 1 >= needed) {
      this.#told = true;
      return tell("win", other, seconds);
    }
    if (kind === "win" && this.#told) {
      this.#told = false;
      return;
    }
    tell(kind === "win" && wins(who) < needed ? "point" : kind, who, seconds);
  }

  touch({ x, y }: Touched): void {
    for (const [who, { left, top, width, height }] of this.#live) {
      const [across, down] = [x / DP - left, y / DP - top];
      if (across >= 0 && down >= 0 && across <= width && down <= height) tell("touch", who, 0);
    }
  }
}

const tell = (event: EventKind | "point", who: Who, seconds: number): void =>
  tellDuel(`figure:${event}:${who}:${Math.round(seconds * paceNow() * SECOND)}`);
