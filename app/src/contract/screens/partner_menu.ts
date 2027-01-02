import { useEffect, useMemo, useRef, useState } from "react";
import { closeScreen, openScreen, send, useSetting } from "../game";
import { type ReturnEntry, returnTo } from "./pause_menu/entries";
import { type Places, usePlaces } from "../places";

export interface Slot {
  index: number;
  empty: boolean;
  usable: boolean;
  discardable: boolean;
  dimmed: boolean;
  favourite: boolean;
  /** Where it is of use: the class of its name. */
  kind: string;
  /** What it is good for: "hp", "mp", "medicine", "food". */
  care: readonly string[];
  name: string;
  description: string;
  species: string;
  count: number;
  icon: string;
  iconRect: string;
}

export type BoxName = "options" | "sort" | "confirm";
export type OptionName = "use" | "move" | "sort" | "drop";

const KINDS = ["of-field", "of-battle", "of-both"];

const slotOf = (fields: Places, index: number): Slot => ({
  index,
  empty: fields.text(`${index}.empty`) !== "false",
  usable: fields.on(`${index}.usable`),
  discardable: fields.on(`${index}.discardable`),
  dimmed: fields.on(`${index}.dimmed`),
  favourite: fields.on(`${index}.favorite`),
  kind: KINDS[fields.number(`${index}.item_color`)] ?? "",
  care: fields
    .text(`${index}.care`)
    .split(" ")
    .filter((care) => care !== ""),
  name: fields.text(`${index}.name`),
  description: fields.text(`${index}.description`),
  species: fields.text(`${index}.description_species`),
  count: Math.floor(fields.number(`${index}.count`)),
  icon: fields.text(`${index}.icon`),
  iconRect: fields.text(`${index}.icon_rect`),
});

/** In battle the empty rows under the last item do not show. */
function withoutEmptyRows(slots: readonly Slot[]): readonly Slot[] {
  const last = slots.reduce((found, { empty }, place) => (empty ? found : place), 0);
  return slots.slice(0, (Math.floor(last / 2) + 1) * 2);
}

/** The slots the bag shows, and whether something chose them. A `whole` one keeps what a need did not ask for. */
function useSlots(
  inBattle: boolean,
  whole: boolean,
): { slots: readonly Slot[]; filtered: boolean } {
  const count = useSetting("bag.slot.count") ?? 0;
  const fields = usePlaces("bag.slot.<n>.<id>");
  const need = useSetting("partner_menu.filter") ?? "";
  const onlyUsable = useSetting("battle_bag_filter") !== false;
  return useMemo(() => {
    const all = Array.from({ length: count }, (_, index) => slotOf(fields, index));
    if (inBattle) {
      return onlyUsable
        ? { slots: all.filter(({ empty, usable }) => !empty && usable), filtered: true }
        : { slots: withoutEmptyRows(all), filtered: false };
    }
    if (need === "" || whole) return { slots: all, filtered: false };
    return { slots: all.filter(({ care }) => care.includes(need)), filtered: true };
  }, [count, fields, need, onlyUsable, inBattle, whole]);
}

export interface Bag {
  slots: readonly Slot[];
  filtered: boolean;
  first: number | undefined;
  box: BoxName | null;
  picked: Slot | null;
  moving: Slot | null;
  pick: (slot: Slot) => void;
  choose: (option: OptionName) => void;
  sort: (order: number) => void;
  drop: (sure: boolean) => void;
  back: () => void;
  stopMoving: () => void;
}

export const mayChoose = (slot: Slot, option: OptionName): boolean =>
  option === "use" ? slot.usable : option === "drop" ? slot.discardable : true;

/** The way back: to the pause menu it was opened from, or to the field or the fight. */
export function useWayBack(opener: ReturnEntry): () => void {
  const context = useSetting("partner_menu.context");
  return () => {
    closeScreen("partner_menu");
    if (context === "battle" || context === "shortcut") return;
    returnTo(opener);
    openScreen("pause_menu");
  };
}

/** The bag: a slot picked opens its options, and an item being moved goes to the next one picked. */
export function useBag(inBattle: boolean, close: () => void, whole = false): Bag {
  const { slots, filtered } = useSlots(inBattle, whole);
  const [box, setBox] = useState<BoxName | null>(null);
  const [place, setPlace] = useState<number | null>(null);
  const [from, setFrom] = useState<number | null>(null);
  const slotAt = (index: number | null) => slots.find((slot) => slot.index === index) ?? null;
  const picked = slotAt(place);
  const back = () => setBox(null);

  const choices: Readonly<Record<OptionName, (slot: number) => void>> = {
    use: (slot) => {
      back();
      if (inBattle) close();
      send("bag_use", slot);
    },
    move: (slot) => {
      back();
      setFrom(slot);
    },
    sort: () => setBox("sort"),
    drop: () => setBox("confirm"),
  };

  return {
    slots,
    filtered,
    first: slots[0]?.index,
    box,
    picked,
    moving: slotAt(from),
    pick: (slot) => {
      if (from !== null) {
        if (from !== slot.index) send("bag_move", `${from} ${slot.index}`);
        setFrom(null);
      } else if (!slot.empty) {
        setPlace(slot.index);
        setBox("options");
      }
    },
    choose: (option) => {
      if (picked && mayChoose(picked, option)) choices[option](picked.index);
    },
    sort: (order) => {
      back();
      send("bag_sort", order);
    },
    drop: (sure) => {
      back();
      if (sure && picked) send("bag_drop", picked.index);
    },
    back,
    stopMoving: () => setFrom(null),
  };
}

export interface BoxEntry {
  id: string;
  text: string;
  choose: () => void;
  unavailable?: boolean;
}

const OPTIONS: readonly OptionName[] = ["use", "move", "sort", "drop"];
const SORT_ORDERS = 3;

const label = (family: string, slot: number) => `${family}.${String(slot).padStart(4, "0")}`;

export const DROP_QUESTION = label("main.inventory_confirm_labels", 0);

const ENTRIES: Readonly<Record<BoxName, (bag: Bag, picked: Slot) => BoxEntry[]>> = {
  options: (bag, picked) =>
    OPTIONS.map((option, at) => ({
      id: `option-${option}`,
      text: label("main.item_menu_labels", at),
      choose: () => bag.choose(option),
      unavailable: !mayChoose(picked, option),
    })),
  sort: (bag) =>
    Array.from({ length: SORT_ORDERS }, (_, order) => ({
      id: `sort-${order}`,
      text: label("main.inventory_sort_labels", order),
      choose: () => bag.sort(order),
    })),
  confirm: (bag) => [
    {
      id: "drop-yes",
      text: label("main.inventory_confirm_labels", 1),
      choose: () => bag.drop(true),
    },
    {
      id: "drop-no",
      text: label("main.inventory_confirm_labels", 2),
      choose: () => bag.drop(false),
    },
  ],
};

/** What the box that is open over the item picked offers, and the one that it starts on. */
export function boxEntries(bag: Bag, box: BoxName, picked: Slot) {
  const entries = ENTRIES[box](bag, picked);
  return { entries, first: box === "confirm" ? "drop-no" : entries[0]!.id };
}

const ALL = "";
const BATTLE = "battle";
/** The kinds a bag can be looked through by, with their names. */
const KIND_NAMES: Readonly<Record<string, string>> = {
  [ALL]: "dev_menu.all",
  hp: "main.stat_labels.0000",
  mp: "main.stat_labels.0001",
  medicine: "dev_menu.group.medicine",
  food: "dev_menu.group.food",
  [BATTLE]: "controls.group.battle",
};

/** What an item is looked for by: its care, or that only a fight has a use for it. */
const kindsOf = ({ care, kind }: Slot): readonly string[] =>
  kind === "of-battle" ? [...care, BATTLE] : care;

export interface KindFilter {
  /** Everything first, and then the kinds that the bag has. */
  kinds: readonly string[];
  kind: string;
  /** The key of its name. */
  name: string;
  on: boolean;
  matches: (slot: Slot) => boolean;
  next: () => void;
}

/** Looks for a kind of item without moving any from its slot. A need that opened the bag has chosen its own. */
export function useKindFilter(slots: readonly Slot[]): KindFilter {
  const [kind, setKind] = useState<string>(useSetting("partner_menu.filter") ?? ALL);
  const had = new Set(slots.flatMap(kindsOf));
  const kinds = Object.keys(KIND_NAMES).filter((each) => each === ALL || had.has(each));
  const on = kind !== ALL;
  const next = () => setKind(kinds[(kinds.indexOf(kind) + 1) % kinds.length] ?? ALL);
  useExtraPress(next);
  return {
    kinds,
    kind,
    name: KIND_NAMES[kind] ?? "",
    on,
    matches: (slot) => !on || kindsOf(slot).includes(kind),
    next,
  };
}

/** The extra button, which the game counts while this menu is open. */
function useExtraPress(listener: () => void): void {
  const presses = useSetting("partner_menu.extra_presses") ?? 0;
  const heard = useRef(presses);
  useEffect(() => {
    if (presses !== heard.current) listener();
    heard.current = presses;
  }, [presses]);
}
