import sheet from "../../assets/cards/sheet.png";
import type { Picture, Rect } from "../Sprite";

/** The drawings of the cards and of the table, in three pixels for two dp. */
export const CARD_SHEET: Picture = { src: sheet, width: 2046, height: 2100 };

const FRAME = { width: 330, height: 450, across: 342 };
const FRAMES_TOP = 12;
const OTHER_FRAME: Rect = [12, 474, FRAME.width, FRAME.height];

const BACK = { width: 201, height: 273, across: 213 };
export const BACKS = [
  "book",
  "snowflake",
  "flame",
  "leaf",
  "moon",
  "gear",
  "sun",
  "infinity",
] as const;

/** The frame of a creature's specialty; the other cards share one. */
export const frameOf = (specialty: number | null): Rect =>
  specialty === null
    ? OTHER_FRAME
    : [12 + specialty * FRAME.across, FRAMES_TOP, FRAME.width, FRAME.height];

export function backOf(name: string): Rect {
  const at = Math.max(0, (BACKS as readonly string[]).indexOf(name));
  const last = at === BACKS.length - 1;
  return last
    ? [12, 936, BACK.width, BACK.height]
    : [354 + at * BACK.across, 474, BACK.width, BACK.height];
}

const BADGE = { side: 144, across: 156 };

/** The round picture of a back, for who has no portrait. */
export const badgeOf = (name: string): Rect => [
  225 + Math.max(0, (BACKS as readonly string[]).indexOf(name)) * BADGE.across,
  936,
  BADGE.side,
  BADGE.side,
];

export const EMPTY_PLACE: Rect = [1473, 936, 246, 336];
export const PILE_CARD: Rect = [1731, 936, 201, 273];
