import { useSetting } from "../../contract/game";
import { useText } from "../../contract/text";
import { FitText } from "../../parts/FitText";
import { Key } from "../../parts/Prompt";
import type { RowFocus, Rows } from "../../parts/use-rows";
import { PackIcon } from "../../parts/PackIcon";
import { ItemBox } from "./ItemBox";
import { slotEntry } from "./pages";
import { SideScroll, SideStart, useTopRow } from "../../parts/SideScroll";
import { type PerSkin, useSkin } from "../../skins/use-skin";
import type { Bag, Slot } from "../../contract/screens/partner_menu";

const COLUMNS = 2;
const LETTERS = 30;
/** The rows of a bag that has not grown. */
const SHORT = 5;

interface BagLook {
  icon: number;
  /** The room of a name. */
  name: number;
  /** The height of a row of slots, the most rows seen at once, and how many of them in a fight. */
  row: number;
  rows: number;
  fightRows: number;
}

const LOOKS: PerSkin<BagLook> = {
  pixel: { icon: 48, name: 290, row: 54, rows: 9, fightRows: 5 },
  astra: { icon: 40, name: 292, row: 48, rows: 8, fightRows: 3 },
};

interface SlotButtonProps {
  slot: Slot;
  look: string;
  focus: RowFocus;
  onPick: () => void;
}

function SlotButton({ slot, look, focus, onPick }: SlotButtonProps) {
  const { empty, name, count, icon, iconRect, kind, favourite, dimmed } = slot;
  const of = useSkin(LOOKS);
  const loved = useSetting("favorite_food") !== false && favourite;
  const nameText = useText(empty ? "" : name);
  const state = empty ? "empty" : `${kind} ${loved ? "favourite" : ""} ${dimmed ? "dimmed" : ""}`;
  return (
    <button className={`slot ${state} ${look}`} {...focus} onClick={onPick}>
      <div className="slot-icon">
        {icon !== "" && <PackIcon icon={icon} rect={iconRect} size={of.icon} />}
      </div>
      {loved && !empty && <div className="favourite-mark" />}
      <div className="slot-name">
        <FitText text={nameText} room={of.name} size={LETTERS} />
      </div>
      {!empty && <span className="slot-count">{count}</span>}
    </button>
  );
}

interface DescriptionProps {
  bag: Bag;
  focused: string;
  /** Nothing in the bag is of the kind asked for. */
  none: boolean;
}

/** What the page says of the item being moved, picked or focused. */
function Description({ bag, focused, none }: DescriptionProps) {
  const { slots, box, picked, moving } = bag;
  const under = slots.find(({ index }) => slotEntry(index) === focused);
  const slot = box ? picked : under;
  const species = useText(slot?.species ?? "");
  const text = useText(slot?.description ?? "", { species });
  const movingName = useText(moving?.name ?? "");
  const move = useText("partner_menu.bag.move_prompt", { name: movingName });
  const noItems = useText("partner_menu.bag.filter_empty");
  const shown = moving ? move : none ? noItems : text;
  return (
    <div className={`bag-description ${none ? "none" : ""}`}>
      <span>{shown}</span>
    </div>
  );
}

function BagFoot({ none }: { none: boolean }) {
  const item = useText(useSetting("bag.result_item") ?? "");
  const result = useText(useSetting("bag.result") ?? "", { name: item });
  const bits = useText("common.bits");
  return (
    <div className={`bag-foot ${none ? "none" : ""}`}>
      <span>{result}</span>
      <span className="money">{`${bits} ${useSetting("bag.money") ?? 0}`}</span>
    </div>
  );
}

/** The keys that pick the partner an item flies to. */
function ThrowHint() {
  const text = useText("partner_menu.throw_target_hint");
  if (useSetting("bag.throw_pick") !== true) return null;
  return (
    <div className="throw-hint">
      <Key action="tab_previous" />
      <Key action="tab_next" />
      <span>{text}</span>
    </div>
  );
}

interface ItemsPageProps {
  bag: Bag;
  rows: Rows;
  inBattle: boolean;
}

export function ItemsPage({ bag, rows, inBattle }: ItemsPageProps) {
  const { slots, box, picked, moving, filtered } = bag;
  const none = filtered && slots.length === 0;
  const { row, rows: most, fightRows } = useSkin(LOOKS);
  const shown = inBattle ? fightRows : most;
  const rowOf = (index: number) => Math.floor(index / COLUMNS);
  const total = Math.ceil(slots.length / COLUMNS);
  const under = slots.findIndex(({ index }) => slotEntry(index) === rows.focused);
  const top = useTopRow(rowOf(under), shown, total);
  const place = picked ? slots.indexOf(picked) : 0;
  const lookOf = (slot: Slot) =>
    slot === moving ? "moving" : box !== null && slot === picked ? "picked" : "";
  return (
    <>
      <div className={`slots ${total > SHORT ? "long" : ""} ${none ? "none" : ""}`}>
        <div className="slot-list side-window" style={{ maxHeight: shown * row }}>
          <SideStart />
          {slots.map((slot) => (
            <SlotButton
              key={slot.index}
              slot={slot}
              look={lookOf(slot)}
              focus={rows.row(slotEntry(slot.index))}
              onPick={() => bag.pick(slot)}
            />
          ))}
        </div>
        <SideScroll top={top} shown={shown} total={total} />
      </div>
      <Description bag={bag} focused={rows.focused} none={none} />
      <BagFoot none={none} />
      {inBattle && <ThrowHint />}
      {box !== null && picked && (
        <ItemBox
          key={box}
          bag={bag}
          box={box}
          picked={picked}
          row={rowOf(place) - top}
          column={place % COLUMNS}
        />
      )}
    </>
  );
}
