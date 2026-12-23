import { useText } from "../../contract/text";
import { Entry } from "../../parts/Entry";
import { useRows } from "../../parts/use-rows";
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

interface ItemBoxProps {
  bag: Bag;
  box: BoxName;
  picked: Slot;
}

/** What to do with the item picked, the sort orders, or whether to throw it away. */
export function ItemBox({ bag, box, picked }: ItemBoxProps) {
  const entries = entriesOf[box](bag, picked);
  const asks = box === "confirm";
  const rows = useRows(asks ? "drop-no" : entries[0]!.id);
  const question = useText(label("inventory_confirm", 0));
  return (
    <div className="box" data-focus-wrap="vertical">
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
