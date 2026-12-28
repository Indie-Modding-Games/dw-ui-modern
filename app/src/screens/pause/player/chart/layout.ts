/** The pages of the chart stand one under the other. */
export const PAGE_HEIGHT = 564;

export interface Species {
  /** Its place in the chart's list. */
  at: number;
  id: string;
  /** Where the game puts it, in its own pixels. */
  x: number;
  y: number;
  /** Its order among the Megas, for one of them. */
  mega: number | undefined;
}

export interface Place {
  page: number;
  x: number;
  y: number;
}

interface Box {
  /** The columns as the game counts them, and where they are drawn. */
  columns: readonly number[];
  drawn: readonly number[];
  rows: readonly number[];
}

const rowsFrom = (first: number, count: number, step: number) =>
  Array.from({ length: count }, (_, row) => first + row * step);

const box = (columns: number[], rows: number[], drawn = columns): Box => ({ columns, rows, drawn });

const FEW = rowsFrom(43, 4, 38);
const MANY = rowsFrom(43, 8, 19);

/** One of each stage. The Champions and Ultimates stand closer than the game's, for the sixth. */
const BOXES: readonly Box[] = [
  box([30], FEW),
  box([67], FEW),
  box([104], rowsFrom(43, 9, 19)),
  box([141, 165, 189, 213], MANY, [140, 162, 184, 206]),
  box([250, 274], MANY, [241, 263]),
  box([297], MANY),
];
const MEGA_BOX = BOXES.length - 1;

export const STAGE_BOXES = BOXES.map((_, stage) => stage);

/** The free places of a box, down each column and then the next, page after page. */
class Grid {
  readonly #box: Box;
  readonly #taken = new Set<number>();
  #next = 0;

  constructor(of: Box) {
    this.#box = of;
  }

  /** The place the game gives a species, unless it is off the grid or taken. */
  own({ x, y }: Species): Place | undefined {
    const { columns, rows } = this.#box;
    const column = columns.indexOf(x);
    const row = rows.indexOf(y);
    const place = column * rows.length + row;
    return column < 0 || row < 0 || this.#taken.has(place) ? undefined : this.#take(place);
  }

  free(): Place {
    while (this.#taken.has(this.#next)) this.#next += 1;
    return this.#take(this.#next);
  }

  #take(place: number): Place {
    this.#taken.add(place);
    const { drawn, rows } = this.#box;
    const size = drawn.length * rows.length;
    const onPage = place % size;
    return {
      page: Math.floor(place / size),
      x: drawn[Math.floor(onPage / rows.length)]!,
      y: rows[onPage % rows.length]!,
    };
  }
}

/** The box whose columns start at x or before it. */
const boxOf = (x: number): number =>
  Math.max(0, BOXES.slice(0, MEGA_BOX).filter(({ columns }) => x >= columns[0]!).length - 1);

/** Where each species goes: its own place on the first page, or the next free one of its box. */
export function layOut(species: readonly Species[]): ReadonlyMap<number, Place> {
  const grids = BOXES.map((of) => new Grid(of));
  const places = new Map<number, Place>();
  const waiting: { box: number; at: number }[] = [];
  for (const one of species.filter(({ mega }) => mega === undefined)) {
    const own = grids[boxOf(one.x)]!.own(one);
    if (own) places.set(one.at, own);
    else waiting.push({ box: boxOf(one.x), at: one.at });
  }
  const megas = species.filter(({ mega }) => mega !== undefined);
  megas.sort((a, b) => a.mega! - b.mega! || a.at - b.at);
  waiting.push(...megas.map(({ at }) => ({ box: MEGA_BOX, at })));
  for (const { box: into, at } of waiting) places.set(at, grids[into]!.free());
  return places;
}
