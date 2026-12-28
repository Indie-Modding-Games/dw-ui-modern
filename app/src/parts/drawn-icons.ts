import items from "../assets/drawn/items.png";
import medal from "../assets/drawn/medal.png";
import lockedMedal from "../assets/drawn/medal_locked.png";
import pictures from "../assets/drawn/pictures.png";
import retroItems from "../skins/pixel/art/items.png";
import retroMedal from "../skins/pixel/art/medal.png";
import retroLockedMedal from "../skins/pixel/art/medal_locked.png";
import retroPictures from "../skins/pixel/art/pictures.png";
import type { PerSkin } from "../skins/use-skin";
import { type Picture, type Rect } from "./Sprite";

/** A picture and the piece of it to draw. */
export interface Piece {
  picture: Picture;
  rect: Rect;
}

type Cell = readonly [left: number, top: number, side: number];

const ITEMS = "/texture/etcdat/item?";
const EGGS = "/texture/etcdat/tama?palette=";
const LIVES = "/texture/etchi/life";
const SYMBOLS = "/map/trai00/texture4/001?palette=3";
const FACES = "/map/gcan11/texture4/000?palette=0";
const STONES = "/map/frzl17/texture4/000?palette=";
const MEDALS = "/texture/etcdat/sboy?palette=15";

const SYMBOL_COUNT = 7;
const FACE_COUNT = 5;

// Both sheets keep the cells of the game's own pictures, in its pixels: these many times larger as files.
const ITEM_SHEET = { width: 256, height: 128 };
const PICTURE_SHEET = { width: 224, height: 112 };

/** The drawings of one skin. */
export interface Drawings {
  items: Picture;
  pictures: Picture;
  medal: Picture;
  lockedMedal: Picture;
}

const SMOOTH: Drawings = {
  items: { ...ITEM_SHEET, src: items },
  pictures: { ...PICTURE_SHEET, src: pictures },
  medal: { src: medal, width: 80, height: 128 },
  lockedMedal: { src: lockedMedal, width: 80, height: 128 },
};

const PIXELS: Drawings = {
  items: { ...ITEM_SHEET, src: retroItems, pixelArt: true },
  pictures: { ...PICTURE_SHEET, src: retroPictures, pixelArt: true },
  medal: { src: retroMedal, width: 30, height: 48, pixelArt: true },
  lockedMedal: { src: retroLockedMedal, width: 30, height: 48, pixelArt: true },
};

export const DRAWINGS: PerSkin<Drawings> = { pixel: PIXELS, astra: SMOOTH };

const whole = (picture: Picture): Piece => ({
  picture,
  rect: [0, 0, picture.width, picture.height],
});

/** Where each of the game's small pictures is in the sheet, by its source and its rectangle. */
const CELLS: ReadonlyMap<string, Cell> = new Map<string, Cell>([
  [`${EGGS}4 96 0 32 32`, [0, 0, 32]],
  [`${EGGS}5 160 0 32 32`, [32, 0, 32]],
  [`${EGGS}6 192 0 32 32`, [64, 0, 32]],
  [`${EGGS}7 128 0 32 32`, [96, 0, 32]],
  [`${LIVES} 0 0 24 24`, [128, 0, 24]],
  [`${LIVES} 24 0 24 24`, [152, 0, 24]],
  [`${STONES}8 0 40 24 24`, [160, 80, 24]],
  [`${STONES}7 48 24 16 16`, [184, 80, 16]],
  [`${STONES}3 48 24 16 16`, [200, 80, 16]],
  ...Array.from({ length: SYMBOL_COUNT }, (_, symbol): [string, Cell] => [
    `${SYMBOLS} ${symbol * 32} 216 32 32`,
    [symbol * 32, 48, 32],
  ]),
  ...Array.from({ length: FACE_COUNT }, (_, face): [string, Cell] => [
    `${FACES} ${face * 32} 0 32 32`,
    [face * 32, 80, 32],
  ]),
]);

const MEDAL_PIECES: ReadonlyMap<string, "medal" | "lockedMedal"> = new Map([
  ["240 176 15 24", "medal"],
  ["240 200 15 24", "lockedMedal"],
]);

/** Our drawing of one of the game's small pictures, or null when it has none. */
export function drawnIcon(drawings: Drawings, source: string, rect: string): Piece | null {
  if (source.startsWith(ITEMS)) {
    const [left = 0, top = 0] = rect.split(" ").map(Number);
    return { picture: drawings.items, rect: [left, top, 16, 16] };
  }
  if (source === MEDALS) {
    const medal = MEDAL_PIECES.get(rect);
    return medal ? whole(drawings[medal]) : null;
  }
  const cell = CELLS.get(`${source} ${rect}`);
  if (!cell) return null;
  const [left, top, side] = cell;
  return { picture: drawings.pictures, rect: [left, top, side, side] };
}
