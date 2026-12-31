import type { Slot } from "../../../../contract/screens/partner_menu";
import { useText } from "../../../../contract/text";
import { PackIcon } from "../../../../parts/PackIcon";

const ICON = 96;

interface ItemCardProps {
  slot: Slot | undefined;
  /** It waits for the slot to be put down on. */
  moving: boolean;
  /** Nothing in the bag is of the kind looked for. */
  none: boolean;
}

/** The item chosen, large, with what it does. */
export function ItemCard({ slot, moving, none }: ItemCardProps) {
  const noItems = useText("partner_menu.bag.filter_empty");
  const shown = !none && slot && !slot.empty;
  return (
    <div className="astra-bag-card">
      {shown && <About key={`${slot.index}${slot.name}`} slot={slot} moving={moving} />}
      {none && <span className="astra-card-text">{noItems}</span>}
    </div>
  );
}

function About({ slot, moving }: { slot: Slot; moving: boolean }) {
  const name = useText(slot.name);
  const species = useText(slot.species);
  const text = useText(slot.description, { species });
  const move = useText("partner_menu.bag.move_prompt", { name });
  const have = useText("shop.owned", { owned: slot.count });
  return (
    <div className="astra-card-about">
      <div className="astra-card-icon">
        <PackIcon icon={slot.icon} rect={slot.iconRect} size={ICON} />
      </div>
      <div className="astra-card-words">
        <span className="astra-card-name">{name}</span>
        <span className="astra-card-text">{moving ? move : text}</span>
      </div>
      <span className="astra-card-have">{have}</span>
    </div>
  );
}
