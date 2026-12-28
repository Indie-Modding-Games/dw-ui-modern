import { type PerSkin, useSkin } from "../../skins/use-skin";

/** What the page takes, in dp; every text of it has the letters of the small font. */
export interface PageSizes {
  letters: number;
  /** The panel's own sides, and what a group and a cell have around their text. */
  sides: number;
  groupSides: number;
  cellSides: number;
  /** What a key has around its name, and the least it takes. */
  keySides: number;
  key: number;
  noticeSides: number;
  /** A line of the message. */
  line: number;
  /** What a button has around its text, with the space beside it. */
  buttonSides: number;
}

const SIZES: PerSkin<PageSizes> = {
  pixel: {
    letters: 26,
    sides: 46,
    groupSides: 20,
    cellSides: 16,
    keySides: 12,
    key: 26,
    noticeSides: 20,
    line: 28,
    buttonSides: 38,
  },
  astra: {
    letters: 26,
    sides: 42,
    groupSides: 24,
    cellSides: 22,
    keySides: 16,
    key: 28,
    noticeSides: 18,
    line: 28,
    buttonSides: 38,
  },
};

export const useSizes = (): PageSizes => useSkin(SIZES);

/** The width of the page's own table of columns, wide and narrow. */
const PANEL = { most: 1080, share: 0.96 };
const FULL = 1060;
const WIDE = { groups: 180, name: 210, cell: 244 };
const NARROW = { groups: 160, name: 170, cell: 200 };
const GAPS = { table: 14, column: 6 };

/** The widths that the texts and the keys of a row may take, in dp. */
export interface Columns {
  name: number;
  keys: number;
  reset: number;
}

export interface Layout {
  width: number;
  narrow: boolean;
  columns: Columns;
  group: number;
  notice: number;
}

export function useLayout(window: number): Layout {
  const { sides, groupSides, cellSides, noticeSides } = useSizes();
  const width = Math.min(PANEL.most, Math.floor(window * PANEL.share));
  const { groups, name, cell } = width >= FULL ? WIDE : NARROW;
  const table = width - sides - groups - GAPS.table;
  const left = table - name - GAPS.column - 2 * (cell + GAPS.column);
  return {
    width,
    narrow: width < FULL,
    columns: { name, keys: cell - cellSides, reset: left - cellSides },
    group: groups - groupSides,
    notice: width - sides - noticeSides,
  };
}
