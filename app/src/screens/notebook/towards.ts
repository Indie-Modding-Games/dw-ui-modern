interface Place {
  x: number;
  y: number;
}

const WAYS: Readonly<Record<string, Place>> = {
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
};
/** Nearer than this along the way, a place stands beside and not ahead. */
const AHEAD = 40;
/** How much worse a unit to the side is than one along the way. */
const ASIDE = 2;
/** More than any way over the page: what is behind comes after all that is ahead. */
const ROUND = 10_000;

/** The place a step leads to: the nearest one that way or, from the last one, the farthest at the other side. */
export function towards(places: readonly Place[], from: number, step: string): number {
  const way = WAYS[step];
  const here = places[from];
  if (!way || !here) return from;
  let best = from;
  let least = Number.POSITIVE_INFINITY;
  places.forEach((place, at) => {
    const x = place.x - here.x;
    const y = place.y - here.y;
    const along = x * way.x + y * way.y;
    if (at === from || Math.abs(along) < AHEAD) return;
    const aside = Math.abs(x * way.y) + Math.abs(y * way.x);
    const far = (along > 0 ? along : along + ROUND) + aside * ASIDE;
    if (far < least) {
      least = far;
      best = at;
    }
  });
  return best;
}
