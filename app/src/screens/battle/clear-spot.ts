const GAP = 6;
const ROUNDS = 6;
const MOST_SPOTS = 16;

export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}
type Spot = readonly [left: number, top: number];

export interface Room {
  width: number;
  height: number;
  /** What already takes a place. */
  taken: readonly Box[];
}

export const boxOf = ([left, top]: Spot, width: number, height: number): Box => ({
  left,
  top,
  right: left + width,
  bottom: top + height,
});

const meet = (one: Box, other: Box): boolean =>
  one.right >= other.left - GAP &&
  one.left <= other.right + GAP &&
  one.bottom >= other.top - GAP &&
  one.top <= other.bottom + GAP;

const around = (box: Box, [left, top]: Spot, width: number, height: number): Spot[] => [
  [left, box.top - GAP - height - 1],
  [left, box.bottom + GAP + 1],
  [box.left - GAP - width - 1, top],
  [box.right + GAP + 1, top],
];

/** The nearest place to `wanted` where a box covers nothing, or the one where it covers least. */
export function clearSpot(room: Room, wanted: Spot, width: number, height: number): Spot {
  const far = ([left, top]: Spot) => Math.abs(left - wanted[0]) + Math.abs(top - wanted[1]);
  const covers = (spot: Spot) =>
    room.taken.filter((box) => meet(boxOf(spot, width, height), box)).length;
  const inside = ([left, top]: Spot) =>
    left >= 0 && top >= 0 && left + width <= room.width && top + height <= room.height;

  let best: { spot: Spot; covered: number } = { spot: wanted, covered: Infinity };
  let spots: Spot[] = [wanted];
  for (let round = 0; round < ROUNDS; round += 1) {
    const next: Spot[] = [];
    for (const spot of spots) {
      const covered = inside(spot) ? covers(spot) : Infinity;
      if (covered === 0) return spot;
      const nearer = covered === best.covered && far(spot) < far(best.spot);
      if (covered < best.covered || (covered < Infinity && nearer)) best = { spot, covered };
      const hit = room.taken.find((box) => meet(boxOf(spot, width, height), box));
      if (hit) next.push(...around(hit, spot, width, height));
    }
    spots = next.sort((a, b) => far(a) - far(b)).slice(0, MOST_SPOTS);
  }
  return best.spot;
}
