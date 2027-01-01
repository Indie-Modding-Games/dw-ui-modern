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

/** Three numbers of its own, from -1 to 1, the same every time. */
const diceOf = (number: number): readonly [number, number, number] => {
  const die = (one: number) => 2 * wrap(number * (0.618 + 0.137 * one) + 0.31 * one, 1) - 1;
  return [die(1), die(2), die(3)];
};

/** A step too small to be seen is not worth writing. */
const fine = (value: number, steps: number): number => Math.round(value * steps) / steps;

/** Orion knows no skew: the same as a turn, a size and another turn. */
function leant(angle: number, lean: number, wide: number, high: number): string {
  const [sin, cos] = [Math.sin(angle * RADIAN), Math.cos(angle * RADIAN)];
  const tan = Math.tan(lean * RADIAN);
  const [a, b] = [cos * wide, (cos * tan - sin) * high];
  const [c, d] = [sin * wide, (sin * tan + cos) * high];
  const [whole, apart] = [Math.hypot(a + d, c - b) / 2, Math.hypot(a - d, c + b) / 2];
  const [one, other] = [Math.atan2(c + b, a - d), Math.atan2(c - b, a + d)];
  const turn = ((other + one) / 2 / RADIAN).toFixed(3);
  const before = ((other - one) / 2 / RADIAN).toFixed(3);
  const size = `${(whole + apart).toFixed(4)}, ${(whole - apart).toFixed(4)}`;
  return ` rotate(${turn}deg) scale(${size}) rotate(${before}deg)`;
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
  readonly #element: HTMLElement;
  #steps = -1;
  #drawn: readonly number[] = [];

  constructor(element: HTMLElement, row: Row, kind: Kind | undefined, place: number) {
    this.#element = element;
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
    this.#element.style.setProperty("transform", written(...to, first));
  }
}

function written(
  x: number,
  y: number,
  angle: number,
  lean: number,
  wide: number,
  high: number,
  first: number,
): string {
  const place = `translate(${x}px, ${y}px)`;
  if (lean !== 0) return place + leant(angle, lean, wide, high);
  const turned = angle === 0 ? "" : ` rotate(${angle}deg)`;
  const sized = wide === 1 && high === 1 ? "" : ` scale(${wide}, ${high})`;
  return place + turned + sized + (first === 0 ? "" : ` rotate(${first.toFixed(2)}deg)`);
}
