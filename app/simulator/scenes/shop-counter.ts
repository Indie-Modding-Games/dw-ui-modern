import { bagSlots, type Held } from "./bag-slots";

/** What each item costs in the game, by the key of its name. A shop pays half. */
const PRICES = {
  "main.item_names.0000": 100,
  "main.item_names.0001": 500,
  "main.item_names.0002": 1000,
  "main.item_names.0003": 2500,
  "main.item_names.0004": 300,
  "main.item_names.0005": 800,
  "main.item_names.0006": 2000,
  "main.item_names.0007": 1500,
  "main.item_names.0008": 300,
  "main.item_names.0009": 2000,
  "main.item_names.0013": 200,
  "main.item_names.0014": 1000,
  "main.item_names.0015": 500,
  "main.item_names.0016": 500,
  "main.item_names.0017": 500,
  "main.item_names.0022": 300,
  "main.item_names.0032": 300,
  "main.item_names.0038": 50,
  "main.item_names.0039": 500,
  "main.item_names.0044": 100,
  "main.item_names.0048": 1000,
  "main.item_names.0052": 1000,
  "main.item_names.0116": 100,
  "game.item_names.poop_kit": 100,
} as const;

export type Ware = keyof typeof PRICES;

export const priceOf = (name: string): number =>
  (PRICES as Readonly<Record<string, number>>)[name] ?? 0;

/** What one seller of the game says, by the moment. */
export const LINES = {
  greeting: "story_000.text.47e0",
  choices: "story_000.text.3be0",
  buy: "story_000.text.4842",
  sell: "story_000.text.486a",
  thanks: "story_000.text.48a2",
  anythingElse: "story_000.text.48b6",
  farewell: "story_000.text.4812",
  farewellAfterTrade: "story_000.text.47f6",
  bits: "story_000.text.3c5e",
} as const;

const SLOTS = 20;

interface Counter {
  phase: "talk" | "list" | "description";
  line: string;
  money: number;
  stock: readonly Ware[];
  /** What the player comes with. */
  held: readonly Held[];
}

/** What the game publishes when a shop is entered. What comes after is of simulation/shop.ts. */
export function shopCounter({ phase, line, money, stock, held }: Counter): Record<string, unknown> {
  const bag = bagSlots(SLOTS, held);
  const inBag = (name: string): number => {
    const at = held.findIndex((_, slot) => bag[`bag.slot.${slot}.name`] === name);
    return held[at]?.[1] ?? 0;
  };
  const rows = stock.map((name, row) => {
    const fields = {
      name,
      price: priceOf(name),
      count: 0,
      owned: inBag(name),
      enabled: priceOf(name) <= money,
      favorite: false,
      description: name.replace("item_names", "item_descs"),
      description_species: "",
    };
    return Object.entries(fields).map(([field, value]) => [`shop.row.${row}.${field}`, value]);
  });
  return {
    ...bag,
    ...Object.fromEntries(rows.flat()),
    "shop.rows": stock.length,
    "shop.phase": phase,
    "shop.described": phase === "description" ? 0 : -1,
    "shop.line_key": line,
    "shop.money": money,
    shop_extras: true,
  };
}
