import type { Entry } from "./notebook";

export interface Point {
  x: number;
  y: number;
}

/** The map's place in the page. */
export const MAP = { left: 72, top: 193, width: 1258, height: 785 };
/** How far apart two coins stay, and how far from the map's edges. */
const APART = 178;
const EDGE = { side: 90, top: 60, bottom: 130 };
const ROUNDS = 60;

const within = (value: number, least: number, most: number): number =>
  Math.max(least, Math.min(most, value));

/** Where each entry is on the map. */
export const spotsOf = (entries: readonly Entry[]): Point[] =>
  entries.map(({ x, y }) => ({ x: MAP.left + x * MAP.width, y: MAP.top + y * MAP.height }));

/** Pushes two coins that lie on each other apart, each as far as the other. */
function part(one: Point, other: Point, turn: number): void {
  let x = other.x - one.x;
  let y = other.y - one.y;
  if (x === 0 && y === 0) {
    x = Math.cos(turn);
    y = Math.sin(turn);
  }
  const far = Math.hypot(x, y);
  if (far >= APART) return;
  const push = (APART - far) / 2 / far;
  one.x -= x * push;
  one.y -= y * push;
  other.x += x * push;
  other.y += y * push;
}

/** Where the coins lie: on their spots, apart where several share one. */
export function coinsOf(spots: readonly Point[]): Point[] {
  const coins = spots.map((spot) => ({ ...spot }));
  for (let round = 0; round < ROUNDS; round += 1) {
    coins.forEach((one, at) =>
      coins.slice(at + 1).forEach((other, after) => part(one, other, at + after + 1)),
    );
    for (const coin of coins) {
      coin.x = within(coin.x, MAP.left + EDGE.side, MAP.left + MAP.width - EDGE.side);
      coin.y = within(coin.y, MAP.top + EDGE.top, MAP.top + MAP.height - EDGE.bottom);
    }
  }
  return coins;
}
