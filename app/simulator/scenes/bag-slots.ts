interface Item {
  palette: number;
  /** What it is good for, as the game says it: the filter goes by it. */
  care?: string;
  /** Where it may be used: 0 in the field, 1 in a fight, 2 in both, 255 nowhere. */
  color: number;
  /** It cannot be thrown away. */
  kept?: boolean;
}

/** By their number in the game's list. A new one needs its name and its description in public/texts. */
const ITEMS = {
  0: { palette: 0, care: "hp", color: 2 },
  1: { palette: 1, care: "hp", color: 2 },
  2: { palette: 18, care: "hp", color: 2 },
  3: { palette: 3, care: "hp", color: 2 },
  4: { palette: 4, care: "mp", color: 2 },
  5: { palette: 8, care: "mp", color: 2 },
  6: { palette: 6, care: "mp", color: 2 },
  7: { palette: 0, care: "hp mp", color: 2 },
  8: { palette: 8, color: 1 },
  9: { palette: 6, care: "hp mp", color: 2 },
  13: { palette: 9, care: "medicine", color: 0 },
  14: { palette: 9, care: "medicine", color: 0 },
  15: { palette: 10, color: 1 },
  17: { palette: 11, color: 1 },
  22: { palette: 13, color: 0 },
  32: { palette: 8, color: 0 },
  38: { palette: 17, care: "food", color: 0 },
  39: { palette: 17, care: "food", color: 0 },
  41: { palette: 18, care: "food", color: 0 },
  44: { palette: 9, care: "food", color: 0 },
  48: { palette: 3, care: "food", color: 0 },
  52: { palette: 20, care: "food hp", color: 0 },
  53: { palette: 11, care: "food mp", color: 0 },
  55: { palette: 1, care: "food hp mp", color: 0 },
  71: { palette: 5, color: 0 },
  116: { palette: 20, color: 0, kept: true },
  121: { palette: 23, care: "food mp", color: 2 },
  123: { palette: 4, color: 255, kept: true },
} satisfies Record<number, Item>;

/** An item and how many of it, or a slot left empty. */
export type Held = readonly [item: keyof typeof ITEMS, count: number] | null;

const FAVOURITE = 38;
const FIGHT_ONLY = 1;
const NOWHERE = 255;
const ICON = 16;
const EMPTY = { empty: true, name: "", description: "", count: 0, care: "", icon: "" };

const slotOf = (held: Held | undefined): Record<string, unknown> => {
  if (!held) return EMPTY;
  const [item, count] = held;
  const { palette, care = "", color, kept = false }: Item = ITEMS[item];
  const number = String(item).padStart(4, "0");
  return {
    empty: false,
    name: `main.item_names.${number}`,
    description: `main.item_descs.${number}`,
    count,
    care,
    favorite: item === FAVOURITE,
    item_color: color,
    usable: color !== FIGHT_ONLY && color !== NOWHERE,
    discardable: !kept,
    dimmed: color === NOWHERE,
    icon: `/texture/etcdat/item?palette=${palette}`,
    icon_rect: `${(item % ICON) * ICON} ${Math.floor(item / ICON) * ICON} ${ICON} ${ICON}`,
  };
};

/** What the game publishes of a bag of so many slots. */
export function bagSlots(count: number, held: readonly Held[]): Record<string, unknown> {
  const slots = Array.from({ length: count }, (_, slot) =>
    Object.entries(slotOf(held[slot])).map(([field, value]) => [
      `bag.slot.${slot}.${field}`,
      value,
    ]),
  );
  return { "bag.slot.count": count, ...Object.fromEntries(slots.flat()) };
}
