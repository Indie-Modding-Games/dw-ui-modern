import { useSetting } from "../../../../contract/game";
import type { Bag, Slot } from "../../../../contract/screens/partner_menu";
import { useText } from "../../../../contract/text";
import { FitText } from "../../../../parts/FitText";
import { useHeld } from "../../../../parts/motion/held";
import type { Mover } from "../../../../parts/motion/mover";
import { PackIcon } from "../../../../parts/PackIcon";
import { SideScroll, SideStart, useTopRow } from "../../../../parts/SideScroll";
import type { RowFocus, Rows } from "../../../../parts/use-rows";
import { OptionBox } from "./OptionBox";
import { flightOf, useFlights } from "./use-flights";

export const slotId = ({ index }: Slot): string => `slot-${index}`;

const COLUMNS = 2;
/** A slot and the gap beside it, in dp, as in bag.css. */
const COLUMN = 418;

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
  mover: Mover;
  focus: RowFocus;
  onPick: () => void;
}

function SlotButton({ slot, size, look, mover, focus, onPick }: SlotButtonProps) {
  const { empty, name, count, icon, iconRect, favourite, dimmed } = slot;
  const loved = useSetting("favorite_food") !== false && favourite;
  const flight = flightOf(slot);
  const flies = useHeld<boolean>(mover.held, flight) === true;
  const text = useText(empty ? "" : name);
  const state = empty ? "empty" : dimmed ? "dimmed" : "";
  return (
    <button className={`astra-slot ${size.look} ${state} ${look}`} {...focus} onClick={onPick}>
      {!empty && (
        <div ref={mover.poses.ref(flight)} className={`astra-slot-item ${flies ? "flying" : ""}`}>
          <div className="astra-slot-icon" style={{ width: size.icon, height: size.icon }}>
            <PackIcon icon={icon} rect={iconRect} size={size.icon} />
          </div>
          {loved && <div className="astra-slot-loved" />}
          <div className="astra-slot-name">
            <FitText text={text} room={NAME_ROOM} size={size.letters} />
          </div>
          <span className="astra-slot-count">{String(count)}</span>
        </div>
      )}
    </button>
  );
}

interface SlotGridProps {
  bag: Bag;
  /** The kind looked for, and those of it. */
  kind: string;
  shown: readonly Slot[];
  chosen: Slot | undefined;
  rows: Rows;
  inBattle: boolean;
}

export function SlotGrid({ bag, kind, shown, chosen, rows, inBattle }: SlotGridProps) {
  const { slots, box, picked, moving } = bag;
  const whole = Math.ceil(slots.length / COLUMNS);
  const total = Math.ceil(shown.length / COLUMNS);
  const size = inBattle ? FIGHT : whole > SMALL.shown ? GROWN : SMALL;
  const { row } = size;
  // The window keeps its size when a kind has few.
  const seen = Math.min(size.shown, whole);
  const rowOf = (slot: Slot | null | undefined) =>
    slot ? Math.floor(shown.indexOf(slot) / COLUMNS) : -1;
  const top = useTopRow(rowOf(chosen), seen, total);
  const mover = useFlights(shown, { columns: COLUMNS, width: COLUMN, height: row });
  const lookOf = (slot: Slot) =>
    slot === moving ? "moving" : box !== null && slot === picked ? "picked" : "";
  return (
    <div className="astra-bag-slots">
      <div
        key={kind}
        className={`astra-bag-list side-window ${total > seen ? "rolls" : ""}`}
        style={{ height: seen * row }}
      >
        <SideStart />
        {shown.map((slot) => (
          <SlotButton
            key={slot.index}
            slot={slot}
            size={size}
            look={lookOf(slot)}
            mover={mover}
            focus={rows.row(slotId(slot))}
            onPick={() => bag.pick(slot)}
          />
        ))}
      </div>
      <SideScroll top={top} shown={seen} total={total} />
      {box !== null && picked && (
        <OptionBox
          key={box}
          bag={bag}
          box={box}
          picked={picked}
          top={(rowOf(picked) - top) * row}
          within={seen * row}
          onLeft={shown.indexOf(picked) % COLUMNS === 1}
        />
      )}
    </div>
  );
}
