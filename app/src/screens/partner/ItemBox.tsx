import { useText } from "../../contract/text";
import { Entry } from "../../parts/Entry";
import { useRows } from "../../parts/use-rows";
import { type PerSkin, useSkin } from "../../skins/use-skin";
import {
  type Bag,
  boxEntries,
  type BoxName,
  DROP_QUESTION,
  type Slot,
} from "../../contract/screens/partner_menu";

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
  const { entries, first } = boxEntries(bag, box, picked);
  const asks = box === "confirm";
  const rows = useRows(first);
  const question = useText(DROP_QUESTION);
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
