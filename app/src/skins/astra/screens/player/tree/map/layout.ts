import type { Cell } from "../../../../../../screens/pause/player/chart/use-chart";

/** Where the forms go in the page, in dp. */
const AREA = { left: 14, top: 114, width: 928, height: 360 };
const SIDES = { most: 44, least: 14 };
/** Between two stages, where the ways are seen. */
const GAP = 30;
const LEAST_COLUMNS = 2;

/** The place of a form: its middle, and its column counted over the whole map. */
export interface Tile {
  at: number;
  x: number;
  y: number;
  column: number;
}

/** A stage with its forms, as a block of tiles. */
export interface StageBlock {
  id: string;
  /** The key of its name. */
  name: string;
  forms: readonly Cell[];
  left: number;
  width: number;
}

export interface MapLayout {
  side: number;
  blocks: readonly StageBlock[];
  tiles: ReadonlyMap<number, Tile>;
}

/** The forms of each stage, from the first stage to the last. */
function stagesOf(cells: readonly Cell[], order: readonly number[]): readonly (readonly Cell[])[] {
  const stages = new Map<string, Cell[]>();
  for (const at of order) {
    const cell = cells[at]!;
    const id = cell.stage ?? "";
    stages.set(id, [...(stages.get(id) ?? []), cell]);
  }
  const rank = ([id, [first]]: [string, Cell[]]) => (id === "mega" ? Infinity : first!.level);
  return [...stages].sort((a, b) => rank(a) - rank(b)).map(([, forms]) => forms);
}

const sum = (numbers: readonly number[]) => numbers.reduce((total, one) => total + one, 0);

/** The largest tiles with which all the stages are in the page at once. */
function fit(counts: readonly number[]): { side: number; columns: readonly number[] } {
  const gaps = GAP * (counts.length - 1);
  const columnsFor = (side: number) =>
    counts.map((count) =>
      Math.max(LEAST_COLUMNS, Math.ceil(count / Math.floor(AREA.height / side))),
    );
  let side = SIDES.most;
  while (side > SIDES.least && sum(columnsFor(side)) * side + gaps > AREA.width) side -= 1;
  return { side, columns: columnsFor(side) };
}

/** Every form on one page, from the first stage at the left to the last at the right. */
export function layOutMap(cells: readonly Cell[], order: readonly number[]): MapLayout {
  const stages = stagesOf(cells, order);
  const { side, columns } = fit(stages.map(({ length }) => length));
  const gap = (AREA.width - sum(columns) * side) / Math.max(1, stages.length - 1);
  const tiles = new Map<number, Tile>();
  const blocks = stages.map((forms, stage): StageBlock => {
    const across = columns[stage]!;
    const before = sum(columns.slice(0, stage));
    const left = AREA.left + before * side + stage * gap;
    // Each stage stands in the middle, so the whole opens like a tree that grows to the right.
    const top = AREA.top + (AREA.height - Math.ceil(forms.length / across) * side) / 2;
    forms.forEach(({ at }, place) => {
      const column = place % across;
      const row = Math.floor(place / across);
      tiles.set(at, {
        at,
        x: left + (column + 0.5) * side,
        y: top + (row + 0.5) * side,
        column: before + column,
      });
    });
    const { stage: id = "", stageName: name } = forms[0]!;
    return { id, name, forms, left, width: across * side };
  });
  return { side, blocks, tiles };
}

const WAYS: Readonly<Record<string, { across: number; down: number }>> = {
  up: { across: 0, down: -1 },
  down: { across: 0, down: 1 },
  left: { across: -1, down: 0 },
  right: { across: 1, down: 0 },
};
export const isWay = (step: string): boolean => step in WAYS;

const nearest = (tiles: readonly Tile[], far: (tile: Tile) => number): Tile | undefined =>
  tiles.reduce<Tile | undefined>(
    (best, tile) => (!best || far(tile) < far(best) ? tile : best),
    undefined,
  );

/** The form beside another one as they are seen, or undefined at the edge of the map. */
export function besideOnMap({ tiles }: MapLayout, at: number, step: string): number | undefined {
  const from = tiles.get(at);
  const way = WAYS[step];
  if (!from || !way) return undefined;
  const all = [...tiles.values()];
  if (way.down !== 0) {
    const ahead = all.filter(
      ({ column, y }) => column === from.column && (y - from.y) * way.down > 0,
    );
    return nearest(ahead, ({ y }) => Math.abs(y - from.y))?.at;
  }
  const column = all.filter((tile) => tile.column === from.column + way.across);
  return nearest(column, ({ y }) => Math.abs(y - from.y))?.at;
}
