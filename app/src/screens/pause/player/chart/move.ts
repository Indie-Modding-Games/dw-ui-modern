import type { Cell } from "./use-chart";

type Cells = readonly Cell[];

/** The smallest by a measure, the first of several; undefined when nothing is left. */
function least(cells: Cells, measure: (cell: Cell) => number): Cell | undefined {
  let best: Cell | undefined;
  for (const cell of cells) if (!best || measure(cell) < measure(best)) best = cell;
  return best;
}

const inColumn = (cells: Cells, x: number) => cells.filter((cell) => cell.x === x);

/** The lowest cell at y or above it, or else the first of the column. */
function level(column: Cells, y: number): Cell | undefined {
  const above = column.filter((cell) => cell.y <= y);
  return least(above, (cell) => -cell.y) ?? least(column, (cell) => cell.y);
}

/** The cell a step leads to on the same page, or undefined at its edge. */
export function beside(cells: Cells, from: Cell, step: string): Cell | undefined {
  const page = cells.filter(({ page }) => page === from.page);
  const way = step === "up" || step === "left" ? -1 : 1;
  if (step === "up" || step === "down") {
    const ahead = inColumn(page, from.x).filter((cell) => (cell.y - from.y) * way > 0);
    return least(ahead, (cell) => (cell.y - from.y) * way);
  }
  const ahead = page.filter((cell) => (cell.x - from.x) * way > 0);
  const column = least(ahead, (cell) => (cell.x - from.x) * way);
  return column && level(inColumn(page, column.x), from.y);
}

/** Where the cursor lands on a page: the top or the bottom of the column nearest x. */
export function landing(cells: Cells, page: number, x: number, bottom: boolean): Cell | undefined {
  const there = cells.filter((cell) => cell.page === page);
  const column = least(there, (cell) => Math.abs(cell.x - x) + cell.x / 1000);
  return column && least(inColumn(there, column.x), ({ y }) => (bottom ? -y : y));
}
