import type { Pose } from "../../../parts/motion/poses";
import type { Who } from "../duel";

/** Where a card lies on the 1280x720 table: its middle in dp, its width there and its angle. */
export interface Place {
  x: number;
  y: number;
  width: number;
  angle: number;
}

/** How high a card is for its width. */
export const CARD_SHAPE = 1.36;
export const POINTS_SHOWN = 3;

type Zone = "deck" | "discard" | "field" | "support" | "points";
type Corner = readonly [left: number, top: number, width: number];

/** As the style sheets put them. */
const CORNERS: Readonly<Record<Who, Readonly<Record<Zone, Corner>>>> = {
  you: {
    deck: [30.7, 564, 88],
    discard: [130.7, 572, 88],
    field: [431.3, 221, 164],
    support: [416, 456, 86],
    points: [269.3, 437.3, 88],
  },
  rival: {
    deck: [1026.7, 24, 74.7],
    discard: [1117.3, 24, 74.7],
    field: [684.7, 221, 164],
    support: [772, 80, 86],
    points: [890.7, 110.7, 78.7],
  },
};

interface Fanned {
  left: number;
  top: number;
  turn: number;
}

/** Where the last cards that gave points lie, one over the other. */
export const POINTS_FAN: Readonly<Record<Who, readonly Fanned[]>> = {
  you: [
    { left: 0, top: 5, turn: -5 },
    { left: 22.7, top: 0, turn: 0 },
    { left: 45.3, top: 5, turn: 5 },
  ],
  rival: [
    { left: 0, top: 0, turn: 3 },
    { left: 24, top: 5, turn: 6 },
    { left: 48, top: 10, turn: 9 },
  ],
};

const MOST_LAYERS = 10;
const CARDS_PER_LAYER = 3;
/** How far each layer of a pile goes from the one under it. */
export const LAYER_SHIFT = { you: { x: -1, y: -3.4 }, rival: { x: -0.6, y: -2 } };

export const layersOf = (count: number): number =>
  Math.max(0, Math.min(MOST_LAYERS, Math.ceil((count - 1) / CARDS_PER_LAYER)));

const middle = (left: number, top: number, width: number, angle = 0): Place => ({
  x: left + width / 2,
  y: top + (width * CARD_SHAPE) / 2,
  width,
  angle,
});

export const placeOf = (who: Who, zone: Zone): Place => middle(...CORNERS[who][zone]);

/** The top of a side's deck or discard with `count` cards. */
export function topOf(who: Who, pile: "deck" | "discard", count: number): Place {
  const place = placeOf(who, pile);
  const layers = layersOf(count);
  const { x, y } = LAYER_SHIFT[who];
  return { ...place, x: place.x + layers * x, y: place.y + layers * y };
}

export function pointsPlace(who: Who, at: number): Place {
  const [left, top, width] = CORNERS[who].points;
  const fanned = POINTS_FAN[who][at]!;
  return middle(left + fanned.left, top + fanned.top, width, fanned.turn);
}

/** The pose that draws what lies at `home` over the place `at`. */
export const poseOver = (at: Place, home: Omit<Place, "angle">): Pose => ({
  x: at.x - home.x,
  y: at.y - home.y,
  scale: at.width / home.width,
  angle: at.angle,
  turn: 0,
  opacity: 1,
});
