import type { Point } from "../lines/pieces";

/** The open form stands here, and over the foot the branch has this height. */
export const FIGURE = { left: 220, top: 20, width: 250, height: 262 };
export const HEIGHT = 402;

const MIDDLE = FIGURE.left + FIGURE.width / 2;
const TRUNK_ENDS: Point = { x: MIDDLE - 75, y: 190 };
const WAYS_START: Point = { x: MIDDLE + 95, y: 170 };

/** The places of those before it, from the root up. Only the last ones are seen. */
const PAST: readonly Point[] = [
  { x: 48, y: 326 },
  { x: 150, y: 234 },
  { x: 58, y: 148 },
  { x: 160, y: 54 },
];
/** With one or two there is no need to zigzag. */
const FEW: Readonly<Record<number, readonly Point[]>> = {
  1: [{ x: 96, y: 270 }],
  2: [
    { x: 60, y: 326 },
    { x: 140, y: 234 },
  ],
};
const ROOT: Point = { x: 0, y: HEIGHT };
export const MOST_PAST = PAST.length;

/** Where each of `count` past forms is, and the pieces of the trunk, from the thickest. */
export function pastOf(count: number): {
  places: readonly Point[];
  trunk: readonly { from: Point; to: Point; width: number }[];
} {
  const places = FEW[count] ?? PAST.slice(0, count);
  const stops = [ROOT, ...places, TRUNK_ENDS];
  const trunk = stops.slice(1).map((to, at) => ({ from: stops[at]!, to, width: 12 - at * 1.5 }));
  return { places, trunk };
}

const NEXT = { left: 566, width: 212, height: 58, gap: 92 };
const LATER = { left: 850, apart: 36, gap: 25, most: 4, mostClose: 2 };
/** The sides that the picture of one can have. */
const PICTURES = [48, 32, 16];
const MARGIN = 16;

export interface NextPlace {
  left: number;
  top: number;
  width: number;
  height: number;
  /** The side of its picture. */
  picture: number;
  /** Whether there are so many that each has less room than it would take. */
  close: boolean;
  /** The way to it from the open form. */
  way: { from: Point; to: Point };
}

/** Where what the open form can become is, one under the other. */
export function nextOf(count: number): readonly NextPlace[] {
  const gap = gapOf(count);
  const first = HEIGHT / 2 - ((count - 1) * gap) / 2;
  const { left, width } = NEXT;
  const height = Math.min(NEXT.height, gap);
  const picture = PICTURES.find((side) => side <= height) ?? PICTURES.at(-1)!;
  const close = picture !== PICTURES[0];
  return Array.from({ length: count }, (_, at) => {
    const middle = first + at * gap;
    return {
      left,
      top: middle - height / 2,
      width,
      height,
      picture,
      close,
      way: { from: WAYS_START, to: { x: left, y: middle } },
    };
  });
}

const gapOf = (count: number) => Math.min(NEXT.gap, (HEIGHT - MARGIN) / Math.max(1, count));

/** What can come after one of them, in two columns so that they fit beside it. */
export function laterOf(next: NextPlace, count: number, among: number): readonly Point[] {
  const seen = Math.min(count, next.close ? LATER.mostClose : LATER.most);
  const gap = Math.min(LATER.gap, gapOf(among) / Math.max(1, seen));
  return Array.from({ length: seen }, (_, at) => ({
    x: LATER.left + (at % 2) * LATER.apart,
    y: next.way.to.y + (at - (seen - 1) / 2) * gap,
  }));
}
