import type { Ask } from "./use-asks";
import { bagNow } from "./use-bag-counts";

export type ListName = "items" | "species" | "maps";

export interface Entry {
  id: string;
  /** The key of its name, which the bag's items share. */
  key: string;
  name: string;
  picture: string;
  rect: string;
}

interface Group {
  key: string;
  /** What the game marks its entries with; every entry when left out. */
  value?: number;
}

interface ListOf {
  columns: number;
  rows: number;
  groups: readonly Group[];
}

const ALL: Group = { key: "dev_menu.all" };
const KINDS = ["recovery", "medicine", "food", "discs", "growth", "others"];
const LEVELS = [1, 2, 3, 4, 5];

export const LISTS: Readonly<Record<ListName, ListOf>> = {
  items: {
    columns: 5,
    rows: 4,
    groups: [ALL, ...KINDS.map((kind, value) => ({ key: `dev_menu.group.${kind}`, value }))],
  },
  species: {
    columns: 5,
    rows: 4,
    groups: [ALL, ...LEVELS.map((value) => ({ key: `pause_menu.chart_level.${value}`, value }))],
  },
  maps: { columns: 4, rows: 3, groups: [] },
};

function giving({ id, key, name }: Entry, amount: number, had: number): Ask {
  return {
    lines: [`give_item("${id} ${amount}")`],
    outcome: async () => {
      const count = ((await bagNow()).get(key) ?? 0) - had;
      return count > 0 ? { key: "dev_menu.item_given", values: { name, count } } : null;
    },
    again: {
      go: (asks) => {
        void bagNow().then((bag) => {
          asks.run(giving({ id, key, name, picture: "", rect: "" }, amount, bag.get(key) ?? 0));
        });
      },
    },
  };
}

/** What choosing an entry asks for. */
export function askFor(
  list: ListName,
  entry: Entry,
  amount: number,
  bag: ReadonlyMap<string, number>,
): Ask {
  if (list === "items") return giving(entry, amount, bag.get(entry.key) ?? 0);
  const line = list === "maps" ? "warp" : "evolve";
  return { lines: [`${line}("${entry.id}")`], outcome: () => ({ plain: entry.name }) };
}
