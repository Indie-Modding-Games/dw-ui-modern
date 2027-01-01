import {
  type Bag,
  boxEntries,
  type BoxEntry,
  type BoxName,
  DROP_QUESTION,
  type Slot,
} from "../../../../contract/screens/partner_menu";
import { useText } from "../../../../contract/text";
import { type RowFocus, useRows } from "../../../../parts/use-rows";

/** In dp: an entry, the question over the answers, and the box around them. */
const ENTRY = 46;
const QUESTION = 44;
const EDGES = 16;

interface OptionBoxProps {
  bag: Bag;
  box: BoxName;
  picked: Slot;
  /** Where the row of the item is among those seen, and the height it has to stay in. */
  top: number;
  within: number;
  /** Over the other column, so the item stays in sight. */
  onLeft: boolean;
}

/** What to do with the item picked, the sort orders, or whether to throw it away. */
export function OptionBox({ bag, box, picked, top, within, onLeft }: OptionBoxProps) {
  const { entries, first } = boxEntries(bag, box, picked);
  const asks = box === "confirm";
  const rows = useRows(first);
  const question = useText(DROP_QUESTION);
  const height = entries.length * ENTRY + (asks ? QUESTION : 0) + EDGES;
  return (
    <div
      className={`astra-options ${onLeft ? "left" : ""}`}
      style={{ top: Math.min(top, within - height) }}
      data-focus-wrap="vertical"
    >
      {asks && <span className="astra-options-question">{question}</span>}
      {entries.map((entry) => (
        <Option key={entry.id} entry={entry} focus={rows.row(entry.id)} />
      ))}
    </div>
  );
}

function Option({ entry, focus }: { entry: BoxEntry; focus: RowFocus }) {
  return (
    <button
      className={`astra-option ${entry.unavailable ? "unavailable" : ""}`}
      {...focus}
      onClick={entry.choose}
    >
      {useText(entry.text)}
    </button>
  );
}
