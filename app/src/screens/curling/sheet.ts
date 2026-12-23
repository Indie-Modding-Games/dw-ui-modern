import type { Rect } from "../../parts/Sprite";

/** The sheet of the stones' game, once for each palette it is drawn with. */
export const SHEET = {
  lastChevron: "/map/frzl17/texture4/000?palette=3",
  digits: "/map/frzl17/texture4/000?palette=1",
  player: "/map/frzl17/texture4/000?palette=7",
  opponent: "/map/frzl17/texture4/000?palette=8",
  playerFace: "/map/frzl17/texture4/000?palette=9",
  opponentFace: "/map/frzl17/texture4/000?palette=10",
  ready: "/map/frzl17/texture4/000?palette=11",
  secondFace: "/map/frzl17/texture4/000?palette=12",
} as const;

/** Where a digit is in the sheet; the last one is the minus. */
export const DIGITS: readonly Rect[] = [
  [64, 24, 16, 16],
  [80, 24, 16, 16],
  [96, 24, 16, 16],
  [64, 40, 16, 16],
  [80, 40, 16, 16],
  [96, 40, 16, 16],
  [72, 56, 16, 16],
  [88, 56, 16, 16],
  [72, 72, 16, 16],
  [88, 72, 16, 16],
  [0, 64, 16, 16],
];
