import { useText } from "../../contract/text";
import { Entry } from "../../parts/Entry";
import { useRows } from "../../parts/use-rows";
import { type PerSkin, useSkin } from "../../skins/use-skin";
import { type Bag, type BoxName, mayChoose, type OptionName, type Slot } from "./use-bag";

interface BoxEntry {
  id: string;
  text: string;
  choose: () => void;
  unavailable?: boolean;
}

const OPTIONS: readonly OptionName[] = ["use", "move", "sort", "drop"];
const SORT_ORDERS = 3;

const label = (block: string, slot: number) =>
  `main.${block}_labels.${String(slot).padStart(4, "0")}`;

const entriesOf: Readonly<Record<BoxName, (bag: Bag, picked: Slot) => BoxEntry[]>> = {
  options: (bag, picked) =>
    OPTIONS.map((option, at) => ({
      id: `option-${option}`,
      text: label("item_menu", at),
      choose: () => bag.choose(option),
      unavailable: !mayChoose(picked, option),
    })),
  sort: (bag) =>
    Array.from({ length: SORT_ORDERS }, (_, order) => ({
      id: `sort-${order}`,
      text: label("inventory_sort", order),
      choose: () => bag.sort(order),
    })),
  confirm: (bag) => [
    { id: "drop-yes", text: label("inventory_confirm", 1), choose: () => bag.drop(true) },
    { id: "drop-no", text: label("inventory_confirm", 2), choose: () => bag.drop(false) },
  ],
};

/** How far down the box of the item in a row hangs, for a skin that puts it beside the item. */
const TOPS: PerSkin<((row: number) => number) | null> = {
  pixel: (row) => (row < 5 ? 72 + 54 * row : 42 + 54 * (row - 5)),
  astra: null,
};

interface ItemBoxProps {
  bag: Bag;
  box: BoxName;
  picked: Slot;
  /** Where the item is among those seen. */
  row: number;
  column: number;
}

/** What to do with the item picked, the sort orders, or whether to throw it away. */
export function ItemBox({ bag, box, picked, row, column }: ItemBoxProps) {
  const entries = entriesOf[box](bag, picked);
  const asks = box === "confirm";
  const rows = useRows(asks ? "drop-no" : entries[0]!.id);
  const question = useText(label("inventory_confirm", 0));
  const topOf = useSkin(TOPS);
  const top = asks ? undefined : topOf?.(row);
  return (
    <div
      className={`box of-${box} ${column > 0 ? "right" : ""}`}
      style={{ top }}
      data-focus-wrap={asks ? "horizontal" : "vertical"}
    >
      {asks && <span className="box-question">{question}</span>}
      {entries.map(({ id, text, choose, unavailable }) => (
        <Entry
          key={id}
          id={id}
          text={text}
          look={unavailable ? "unavailable" : ""}
          focus={rows.row(id)}
          onChoose={choose}
        />
      ))}
    </div>
  );
}
