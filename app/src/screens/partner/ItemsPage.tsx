import { useSetting } from "../../contract/game";
import { useText } from "../../contract/text";
import { Key } from "../../parts/Prompt";
import type { RowFocus, Rows } from "../../parts/use-rows";
import { PackIcon } from "../../parts/PackIcon";
import { ItemBox } from "./ItemBox";
import { slotEntry } from "./pages";
import type { Bag, Slot } from "./use-bag";

const ICON_SIZE = 32;

interface SlotButtonProps {
  slot: Slot;
  look: string;
  focus: RowFocus;
  onPick: () => void;
}

function SlotButton({ slot, look, focus, onPick }: SlotButtonProps) {
  const { empty, name, count, icon, iconRect, favourite, dimmed } = slot;
  const loved = useSetting("favorite_food") !== false && favourite;
  const nameText = useText(empty ? "partner_menu.bag.empty" : name);
  const state = empty ? "empty" : `${dimmed ? "dimmed" : ""} ${loved ? "favourite" : ""}`;
  return (
    <button className={`slot ${state} ${look}`} {...focus} onClick={onPick}>
      <div className="slot-icon">
        {icon !== "" && <PackIcon icon={icon} rect={iconRect} size={ICON_SIZE} />}
      </div>
      {loved && !empty && <div className="favourite-mark" />}
      <span className="slot-name">{nameText}</span>
      {!empty && <span className="slot-count">{count}</span>}
    </button>
  );
}

/** What the page says of the item being moved, picked or focused. */
function Description({ bag, focused }: { bag: Bag; focused: string }) {
  const { slots, box, picked, moving, filtered } = bag;
  const under = slots.find(({ index }) => slotEntry(index) === focused);
  const slot = box ? picked : under;
  const species = useText(slot?.species ?? "");
  const text = useText(slot?.description ?? "", { species });
  const movingName = useText(moving?.name ?? "");
  const move = useText("partner_menu.bag.move_prompt", { name: movingName });
  const none = useText("partner_menu.bag.filter_empty");
  const shown = moving ? move : filtered && slots.length === 0 ? none : text;
  return (
    <div className="bag-description">
      <span>{shown}</span>
    </div>
  );
}

function BagFoot() {
  const item = useText(useSetting("bag.result_item") ?? "");
  const result = useText(useSetting("bag.result") ?? "", { name: item });
  const bits = useText("common.bits");
  return (
    <div className="bag-foot">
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
  const { slots, box, picked, moving } = bag;
  const lookOf = (slot: Slot) =>
    slot === moving ? "moving" : box !== null && slot === picked ? "picked" : "";
  return (
    <>
      <div className="slots">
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
      <Description bag={bag} focused={rows.focused} />
      <BagFoot />
      {inBattle && <ThrowHint />}
      {box !== null && picked && <ItemBox key={box} bag={bag} box={box} picked={picked} />}
    </>
  );
}
