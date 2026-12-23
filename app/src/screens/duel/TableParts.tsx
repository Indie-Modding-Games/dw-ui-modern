import { memo } from "react";
import { useControl } from "../../contract/game";
import { useText } from "../../contract/text";
import { CARD_SHEET } from "../../parts/cards/card-sheet";
import { KeyFace } from "../../parts/KeyFace";
import { Cut, type Rect } from "../../parts/Sprite";

/** The drawings of the table beside those of the cards. */
export const PIECES = {
  haloYou: [12, 1284, 381, 381],
  haloRival: [405, 1284, 381, 381],
  ring: [798, 1284, 171, 171],
  points: [981, 1284, 105, 72],
  gemYou: [1098, 1284, 60, 60],
  gemRival: [1170, 1284, 60, 60],
  gemNone: [1242, 1284, 60, 60],
  stageDone: [435, 1818, 129, 129],
  button: [576, 1818, 378, 126],
  buttonLit: [966, 1818, 378, 126],
  buttonOff: [1356, 1818, 378, 126],
} as const satisfies Record<string, Rect>;

/** By attack: the box of its name, the one of the chosen attack and its sign. */
export const PILLS: readonly Rect[] = [
  [1314, 1284, 336, 99],
  [1662, 1284, 336, 99],
  [12, 1677, 336, 99],
];
export const PILLS_LIT: readonly Rect[] = [
  [360, 1677, 336, 99],
  [708, 1677, 336, 99],
  [1056, 1677, 336, 99],
];
export const SIGNS: readonly Rect[] = [
  [1404, 1677, 51, 51],
  [1467, 1677, 51, 51],
  [1530, 1677, 51, 51],
];

/** By stage of the turn, and lit for the one that is on. */
export const STAGE_ICONS: readonly Rect[] = [
  [1593, 1677, 129, 129],
  [1734, 1677, 129, 129],
  [1875, 1677, 129, 129],
];
export const STAGE_ICONS_LIT: readonly Rect[] = [
  [12, 1818, 129, 129],
  [153, 1818, 129, 129],
  [294, 1818, 129, 129],
];

export const Piece = memo(function Piece({ rect, look }: { rect: Rect; look: string }) {
  return <Cut of={CARD_SHEET} rect={rect} look={look} />;
});

export const TableKey = memo(function TableKey({ action }: { action: string }) {
  return (
    <span className="table-key">
      <KeyFace of={useControl(action)} />
    </span>
  );
});

export const Word = memo(function Word({ text, look = "" }: { text: string; look?: string }) {
  return <span className={look}>{useText(text)}</span>;
});
