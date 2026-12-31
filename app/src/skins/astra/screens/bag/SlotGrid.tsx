import { useSetting } from "../../../../contract/game";
import type { Bag, Slot } from "../../../../contract/screens/partner_menu";
import { useText } from "../../../../contract/text";
import { FitText } from "../../../../parts/FitText";
import { PackIcon } from "../../../../parts/PackIcon";
import { SideScroll, useTopRow } from "../../../../parts/SideScroll";
import type { RowFocus, Rows } from "../../../../parts/use-rows";
import { OptionBox } from "./OptionBox";

export const slotId = ({ index }: Slot): string => `slot-${index}`;

const COLUMNS = 2;

/** How a bag is laid out, in dp. bag.css has the slots of each look, a row with the gap under it. */
interface Size {
  look: string;
  shown: number;
  row: number;
  icon: number;
  letters: number;
}
/** The bag of the start fills the window; one that has grown shows more, and rolls. */
const SMALL: Size = { look: "large", shown: 5, row: 68, icon: 44, letters: 27 };
const GROWN: Size = { look: "small", shown: 10, row: 40, icon: 30, letters: 24 };
/** In a fight the field stays in sight. */
const FIGHT: Size = { ...GROWN, shown: 3 };

const NAME_ROOM = 310;

interface SlotButtonProps {
  slot: Slot;
  size: Size;
  look: string;
  lit: boolean;
  focus: RowFocus;
  onPick: () => void;
}

function SlotButton({ slot, size, look, lit, focus, onPick }: SlotButtonProps) {
  const { empty, name, count, icon, iconRect, favourite, dimmed } = slot;
  const loved = useSetting("favorite_food") !== false && favourite;
  const text = useText(empty ? "" : name);
  const state = empty ? "empty" : `${lit ? "" : "unlit"} ${dimmed ? "dimmed" : ""}`;
  return (
    <button
      className={`astra-slot ${size.look} ${state} ${look}`}
      disabled={!lit}
      {...focus}
      onClick={onPick}
    >
      {!empty && (
        <>
          <div className="astra-slot-icon" style={{ width: size.icon, height: size.icon }}>
            <PackIcon icon={icon} rect={iconRect} size={size.icon} />
          </div>
          {loved && <div className="astra-slot-loved" />}
          <div className="astra-slot-name">
            <FitText text={text} room={NAME_ROOM} size={size.letters} />
          </div>
          <span className="astra-slot-count">{String(count)}</span>
        </>
      )}
    </button>
  );
}

interface SlotGridProps {
  bag: Bag;
  /** Those that can be chosen. */
  lit: readonly Slot[];
  chosen: Slot | undefined;
  rows: Rows;
  inBattle: boolean;
}

export function SlotGrid({ bag, lit, chosen, rows, inBattle }: SlotGridProps) {
  const { slots, box, picked, moving } = bag;
  const total = Math.ceil(slots.length / COLUMNS);
  const size = inBattle ? FIGHT : total > SMALL.shown ? GROWN : SMALL;
  const { shown, row } = size;
  const rowOf = (slot: Slot | null | undefined) =>
    slot ? Math.floor(slots.indexOf(slot) / COLUMNS) : -1;
  const top = useTopRow(rowOf(chosen), shown, total);
  const lookOf = (slot: Slot) =>
    slot === moving ? "moving" : box !== null && slot === picked ? "picked" : "";
  return (
    <div className="astra-bag-slots">
      <div className="astra-bag-list" style={{ height: Math.min(shown, total) * row }}>
        {slots.map((slot) => (
          <SlotButton
            key={slot.index}
            slot={slot}
            size={size}
            look={lookOf(slot)}
            lit={lit.includes(slot)}
            focus={rows.row(slotId(slot))}
            onPick={() => bag.pick(slot)}
          />
        ))}
      </div>
      <SideScroll top={top} shown={shown} total={total} />
      {box !== null && picked && (
        <OptionBox
          key={box}
          bag={bag}
          box={box}
          picked={picked}
          top={(rowOf(picked) - top) * row}
          within={shown * row}
          onLeft={slots.indexOf(picked) % COLUMNS === 1}
        />
      )}
    </div>
  );
}
