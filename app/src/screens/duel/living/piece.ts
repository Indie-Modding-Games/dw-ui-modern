import type { ElementStyle, Motion } from "@adoriona/orion-dom";

import { cutOf } from "../../../parts/Sprite";
import { wrap } from "./maths";
import type { Kind, Row, Scene } from "./scene";

/** How a piece is drawn away from its place: dp, degrees and shares of its size. */
export interface Put {
  x?: number;
  y?: number;
  angle?: number;
  lean?: number;
  wide?: number;
  high?: number;
  /** A turn before everything else. */
  first?: number;
  opacity?: number;
}

/** The dp of a pixel of the table's 1920x1080 picture. */
export const DP = 1280 / 1920;
const FEELS = 85;
const OPACITY_STEPS = 64;
const RADIAN = Math.PI / 180;

type Drawn = { style: ElementStyle };
type To = readonly [number, number, number, number, number, number];

/** Three numbers of its own, from -1 to 1, the same every time. */
const diceOf = (number: number): readonly [number, number, number] => {
  const die = (one: number) => 2 * wrap(number * (0.618 + 0.137 * one) + 0.31 * one, 1) - 1;
  return [die(1), die(2), die(3)];
};

/** A step too small to be seen is not worth writing. */
const fine = (value: number, steps: number): number => Math.round(value * steps) / steps;

/** Orion knows no skew: the same as a turn, a size and another turn. */
function leant(angle: number, lean: number, wide: number, high: number): Motion[] {
  const [sin, cos] = [Math.sin(angle * RADIAN), Math.cos(angle * RADIAN)];
  const tan = Math.tan(lean * RADIAN);
  const [a, b] = [cos * wide, (cos * tan - sin) * high];
  const [c, d] = [sin * wide, (sin * tan + cos) * high];
  const [whole, apart] = [Math.hypot(a + d, c - b) / 2, Math.hypot(a - d, c + b) / 2];
  const [one, other] = [Math.atan2(c + b, a - d), Math.atan2(c - b, a + d)];
  return [
    ["rotate", fine((other + one) / 2 / RADIAN, 1000)],
    ["scale", fine(whole + apart, 10000), fine(whole - apart, 10000)],
    ["rotate", fine((other - one) / 2 / RADIAN, 1000)],
  ];
}

/** What an image of a row needs to show its part of the atlas, at the size it has on the table. */
export function dressOf(scene: Scene, row: Row): Record<string, string> {
  const scale = DP / (row.scale ?? 1);
  const size = {
    width: `${row.width * scale}px`,
    height: `${row.height * scale}px`,
    transformOrigin: `${(row.turnX * DP).toFixed(2)}px ${(row.turnY * DP).toFixed(2)}px`,
  };
  if (row.live) return size;
  const [width, height] = scene.sheets[row.sheet - 1]!;
  const cut = cutOf({ src: "", width, height }, [row.x, row.y, row.width, row.height]);
  return { ...size, objectViewBox: cut };
}

/** An image of the atlas on the table, which moves by itself and feels what happens. */
export class Piece {
  readonly row: Row;
  readonly kind: Kind | undefined;
  /** Where it turns, in dp of the table. */
  readonly x: number;
  readonly y: number;
  readonly dice: readonly [number, number, number];
  readonly feels: number;
  calm = false;
  kept = 0;
  awayX = 0;
  awayY = 0;
  readonly #element: Drawn;
  #steps = -1;
  #drawn: readonly number[] = [];

  constructor(element: HTMLElement, row: Row, kind: Kind | undefined, place: number) {
    this.#element = element as unknown as Drawn;
    this.row = row;
    this.kind = kind;
    this.x = (row.left + row.turnX) * DP;
    this.y = (row.top + row.turnY) * DP;
    this.dice = diceOf(row.up === undefined ? place : (row.lamp ?? place));
    this.feels = kind?.reach ?? FEELS;
  }

  get awake(): boolean {
    return this.kind !== undefined && !this.kind.asleep;
  }

  covers(x: number, y: number): boolean {
    const { left, top, width, height, scale = 1 } = this.row;
    const [across, down] = [x / DP - left, y / DP - top];
    return across >= 0 && down >= 0 && across <= width / scale && down <= height / scale;
  }

  put({ x = 0, y = 0, angle = 0, lean = 0, wide = 1, high = 1, first = 0, opacity = 1 }: Put) {
    const steps = Math.round(Math.max(0, Math.min(1, opacity)) * OPACITY_STEPS);
    if (steps !== this.#steps) {
      this.#steps = steps;
      this.#element.style.setProperty("opacity", `${steps / OPACITY_STEPS}`);
    }
    if (steps === 0) return;
    const { turnX, turnY } = this.row;
    const to = [
      fine(this.x + x - turnX * DP, 20),
      fine(this.y + y - turnY * DP, 20),
      fine(angle, 20),
      fine(lean, 20),
      fine(wide, 1000),
      fine(high, 1000),
    ] as const;
    if (to.every((value, at) => value === this.#drawn[at])) return;
    this.#drawn = to;
    this.#element.style.setTransform(...written(to, first));
  }
}

function written([x, y, angle, lean, wide, high]: To, first: number): Motion[] {
  const steps: Motion[] = [["translate", x, y]];
  if (lean !== 0) return steps.concat(leant(angle, lean, wide, high));
  if (angle !== 0) steps.push(["rotate", angle]);
  if (wide !== 1 || high !== 1) steps.push(["scale", wide, high]);
  if (first !== 0) steps.push(["rotate", fine(first, 100)]);
  return steps;
}
