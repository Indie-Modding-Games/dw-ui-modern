import type { Held } from "../bag-slots";
import type { Ware } from "../shop-counter";

/** More than what was recorded, as a shop has later on: enough to roll, and some too dear for the money. */
export const STOCK: readonly Ware[] = [
  "main.item_names.0001",
  "main.item_names.0002",
  "main.item_names.0003",
  "main.item_names.0005",
  "main.item_names.0013",
  "main.item_names.0014",
  "main.item_names.0015",
  "main.item_names.0016",
  "main.item_names.0017",
  "main.item_names.0022",
  "main.item_names.0039",
  "game.item_names.poop_kit",
];
export const MONEY = 2400;

/** The last one is of those that no shop takes. */
export const HELD: readonly Held[] = [
  [0, 5],
  [1, 3],
  [4, 4],
  [14, 1],
  [38, 12],
  [44, 6],
  [15, 2],
  [52, 1],
  [32, 3],
  [48, 2],
  [116, 1],
];
