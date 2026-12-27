import { useMemo, useState } from "react";
import { send, useSetting } from "../../contract/game";
import { type Places, usePlaces } from "../../contract/places";

export interface Slot {
  index: number;
  empty: boolean;
  usable: boolean;
  discardable: boolean;
  dimmed: boolean;
  favourite: boolean;
  /** Where it is of use: the class of its name. */
  kind: string;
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

/** The slots the bag shows, and whether something chose them. */
function useSlots(inBattle: boolean): { slots: readonly Slot[]; filtered: boolean } {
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
    if (need === "") return { slots: all, filtered: false };
    const answers = ({ index, empty }: Slot) =>
      !empty && fields.text(`${index}.care`).split(" ").includes(need);
    return { slots: all.filter(answers), filtered: true };
  }, [count, fields, need, onlyUsable, inBattle]);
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

/** The bag: a slot picked opens its options, and an item being moved goes to the next one picked. */
export function useBag(inBattle: boolean, close: () => void): Bag {
  const { slots, filtered } = useSlots(inBattle);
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
