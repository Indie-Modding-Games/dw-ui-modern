import { scene } from "../scene";
import { FIELD } from "../shared";

interface Item {
  /** The number of the game's list of items. */
  item: number;
  count: number;
  palette: number;
  care?: string;
  /** Where it may be used: 0 in the field, 1 in a fight, 2 in both. */
  color?: number;
  favorite?: boolean;
}

/** Every kind that the bag tells apart, out of order, as a player leaves them. */
const ITEMS: readonly (Item | null)[] = [
  { item: 0, count: 5, palette: 0, care: "hp" },
  { item: 4, count: 4, palette: 4, care: "mp" },
  { item: 1, count: 3, palette: 1, care: "hp" },
  { item: 14, count: 3, palette: 9, care: "medicine", color: 0 },
  { item: 38, count: 12, palette: 17, care: "food", color: 0, favorite: true },
  { item: 5, count: 2, palette: 8, care: "mp" },
  { item: 2, count: 2, palette: 18, care: "hp" },
  null,
  { item: 7, count: 1, palette: 0, care: "hp mp" },
  { item: 6, count: 1, palette: 6, care: "mp" },
  { item: 8, count: 1, palette: 8, color: 1 },
  { item: 3, count: 1, palette: 3, care: "hp" },
  { item: 39, count: 2, palette: 17, care: "food", color: 0 },
  { item: 9, count: 1, palette: 6, care: "hp mp" },
];
const SLOTS = 20;
const ICON = 16;

const slotOf = (given: Item | null | undefined): Record<string, unknown> => {
  if (!given) return { empty: true, name: "", description: "", count: 0, care: "", icon: "" };
  const { item, count, palette, care = "", color = 2, favorite = false } = given;
  const number = String(item).padStart(4, "0");
  return {
    empty: false,
    name: `main.item_names.${number}`,
    description: `main.item_descs.${number}`,
    count,
    care,
    favorite,
    item_color: color,
    usable: color !== 1,
    discardable: true,
    dimmed: false,
    icon: `/texture/etcdat/item?palette=${palette}`,
    icon_rect: `${(item % ICON) * ICON} ${Math.floor(item / ICON) * ICON} ${ICON} ${ICON}`,
  };
};

const slots = Array.from({ length: SLOTS }, (_, slot) =>
  Object.entries(slotOf(ITEMS[slot])).map(([field, value]) => [`bag.slot.${slot}.${field}`, value]),
);

export const bagFull = scene({
  id: "bag-full",
  name: { en: "Bag: grown, with every kind", es: "Bolsa: ampliada, con todos los tipos" },
  open: [...FIELD, "partner_menu"],
  backdrop: "city",
  back: "pause",
  own: { setting: { "bag.slot.count": SLOTS, ...Object.fromEntries(slots.flat()) } },
});
