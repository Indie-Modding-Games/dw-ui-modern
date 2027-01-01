import type { MockHost } from "@adoriona/orion-host/mock";

const BAG = "setting.bag.";
const FIELDS = `${BAG}slot.<n>.<id>`;

type Slot = Readonly<Record<string, string | null>>;
type Order = (slots: Slot[], value: unknown) => Told;
interface Told {
  result: "moved" | "sorted" | "used" | "dropped";
  /** The key of the name of the item. */
  item: string;
}

/** The categories of the game's items: the first number of each run, and the category that it is of. */
const RUNS: readonly (readonly [from: number, category: number])[] = [
  [0, 0],
  [8, 1],
  [15, 3],
  [22, 5],
  [23, 4],
  [32, 5],
  [38, 2],
  [71, 4],
  [115, 5],
  [122, 0],
  [123, 5],
  [125, 4],
];
/** The orders of its menu, of those categories. */
const ORDERS = [
  [0, 1, 3, 2, 5, 4],
  [2, 5, 0, 1, 4, 3],
  [2, 0, 1, 3, 5, 4],
];
const EMPTY: Slot = { empty: "true", name: "", description: "", count: "0", care: "", icon: "" };

const isEmpty = (slot: Slot | undefined): boolean => slot?.empty !== "false";
const nameOf = (slot: Slot | undefined): string => slot?.name ?? "";
const numberOf = (slot: Slot): number => Number(nameOf(slot).split(".").at(-1));
const categoryOf = (slot: Slot): number =>
  RUNS.filter(([from]) => from <= numberOf(slot)).at(-1)?.[1] ?? 0;

function swap(slots: Slot[], one: number, other: number): void {
  [slots[one], slots[other]] = [slots[other]!, slots[one]!];
}

/** What the game does with each order of the bag. The partner takes whatever it is given. */
const ORDERED = {
  bag_move: (slots, value) => {
    const [from = 0, to = 0] = String(value).split(" ").map(Number);
    const item = nameOf(slots[from]);
    swap(slots, from, to);
    return { result: "moved", item };
  },
  bag_sort: (slots, value) => {
    const order = ORDERS[Number(value)] ?? [];
    const wanted = slots
      .filter((slot) => !isEmpty(slot))
      .sort(
        (one, other) =>
          order.indexOf(categoryOf(one)) - order.indexOf(categoryOf(other)) ||
          numberOf(one) - numberOf(other),
      );
    // Each goes to its place from where it is, so the empty slots end where the swaps leave them.
    for (const [place, slot] of wanted.entries()) swap(slots, place, slots.indexOf(slot));
    return { result: "sorted", item: "" };
  },
  bag_use: (slots, value) => {
    const at = Number(value);
    const slot = slots[at]!;
    const left = Number(slot.count) - 1;
    slots[at] = left > 0 ? { ...slot, count: String(left) } : EMPTY;
    return { result: "used", item: nameOf(slot) };
  },
  bag_drop: (slots, value) => {
    const at = Number(value);
    const item = nameOf(slots[at]);
    slots[at] = EMPTY;
    return { result: "dropped", item };
  },
} satisfies Record<string, Order>;

export type BagOrder = keyof typeof ORDERED;

type Row = { at: string; value: string | null };

function slotsOf(rows: readonly Row[], count: number): Slot[] {
  const slots = Array.from({ length: count }, (): Record<string, string | null> => ({}));
  for (const { at, value } of rows) {
    const [slot = "", field = ""] = at.split(".");
    const fields = slots[Number(slot)];
    if (fields) fields[field] = value;
  }
  return slots;
}

/** Does it with the bag on show. The recording stays as it was, so the next scene brings the bag back. */
export function orderBag(host: MockHost, order: BagOrder, value: unknown): void {
  const get = (name: string) => host.get(name as never) as unknown;
  const set = (name: string, now: unknown) => host.set(name as never, now as never);
  const slots = slotsOf(get(FIELDS) as readonly Row[], Number(get(`${BAG}slot.count`)));
  const { result, item } = ORDERED[order](slots, value);
  set(
    FIELDS,
    slots.flatMap((slot, at) =>
      Object.entries(slot).map(([field, now]) => ({ at: `${at}.${field}`, value: now })),
    ),
  );
  set(`${BAG}result_item`, item);
  set(`${BAG}result`, `partner_menu.bag_result.${result}`);
  set(`${BAG}revision`, Number(get(`${BAG}revision`) ?? 0) + 1);
}
