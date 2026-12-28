import { useMemo } from "react";
import { useSetting } from "../../../../contract/game";
import { type Places, usePlaces } from "../../../../contract/places";
import type { Cell } from "./use-chart";

/** The game lays the tree out from this corner, in pixels of three dp. */
const DOT = 3;
const LEFT = 11;
const TOP = 32;
const SEGMENTS = [0, 1, 2];
const INSETS = [0, 1, 2, 3, 4, 5];

interface Paint {
  middle: string;
  edge: string;
}
const FROM: Paint = { middle: "#e39407", edge: "#db6500" };

export interface Line {
  left: number;
  top: number;
  width: number;
  turn: number;
}

/** A form beside the open one, with the way to it. */
export interface Branch {
  cell: Cell;
  left: number;
  top: number;
  lines: readonly Line[];
  paint: Paint;
}

export interface Tree {
  insets: readonly { left: number; top: number; width: number; height: number }[];
  from: readonly Branch[];
  /** From top to bottom. */
  to: readonly Branch[];
}

/** Where the ways of a side start in the game's list, with an odd or an even number of them. */
const SIDES = {
  from: { slots: 5, odd: { first: 4, most: 5 }, even: { first: 0, most: 4 } },
  to: { slots: 6, odd: { first: 15, most: 5 }, even: { first: 9, most: 6 } },
} as const;

const hex = (value: number) => Math.floor(value).toString(16).padStart(2, "0");

function treeOf(cells: readonly Cell[], at: number, detail: Places, ways: Places[]): Tree {
  const value = (group: string, row: number, column: number) =>
    detail.number(`${group}.${row}.${column}`);
  const colour = (row: number) =>
    `#${[0, 1, 2].map((one) => hex(value("colors", row, one))).join("")}`;

  const linesOf = (row: number): Line[] =>
    SEGMENTS.map((segment) => {
      const x = value("lines", row, segment);
      const y = value("lines", row, segment + 4);
      const across = value("lines", row, segment + 1) - x;
      const down = value("lines", row, segment + 5) - y;
      return {
        left: (x + 149) * DOT,
        top: (y + 88) * DOT,
        width: (Math.hypot(across, down) + 1) * DOT,
        turn: (Math.atan2(down, across) * 180) / Math.PI,
      };
    });

  const branches = (side: keyof typeof SIDES, forms: Places): Branch[] => {
    const { slots, odd, even } = SIDES[side];
    const all = Array.from({ length: slots }, (_, slot) => {
      const text = forms.text(`${at}.${slot}`);
      return text === "" ? -1 : Number(text);
    });
    const { first, most } = all.filter((one) => one >= 0).length % 2 === 1 ? odd : even;
    return all.slice(0, most).flatMap((form, slot) => {
      const cell = cells[form];
      if (!cell) return [];
      const row = first + slot;
      return {
        cell,
        left: (value("sprites", row, 0) + 159 - LEFT) * DOT,
        top: (value("sprites", row, 1) + 119 - TOP) * DOT,
        lines: linesOf(row),
        paint: side === "from" ? FROM : { middle: colour(slot * 2), edge: colour(slot * 2 + 1) },
      };
    });
  };

  return {
    insets: INSETS.map((row) => ({
      left: (value("insets", row, 0) - LEFT) * DOT,
      top: (value("insets", row, 1) - TOP) * DOT,
      width: (value("insets", row, 2) + 1) * DOT,
      height: (value("insets", row, 3) + 1) * DOT,
    })),
    from: branches("from", ways[0]!),
    to: branches("to", ways[1]!).sort((a, b) => a.top - b.top),
  };
}

/** What a form comes from and what it can become, or null until the game has laid it out. */
export function useTree(cells: readonly Cell[], at: number): Tree | null {
  const detail = usePlaces("player.chart.detail.<id>.<n>.<n>");
  const from = usePlaces("player.chart.<n>.from.<n>");
  const to = usePlaces("player.chart.<n>.to.<n>");
  const boxes = useSetting("player.chart.detail.layout_ready") === true;
  const paths = useSetting("player.chart.detail.paths_ready") === true;
  return useMemo(
    () => (boxes && paths ? treeOf(cells, at, detail, [from, to]) : null),
    [cells, at, detail, from, to, boxes, paths],
  );
}
