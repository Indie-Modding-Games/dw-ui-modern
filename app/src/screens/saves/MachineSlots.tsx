import { send, useSetting } from "../../contract/game";
import { usePlaces } from "../../contract/places";
import { useText } from "../../contract/text";
import { useRows, type RowFocus } from "../../parts/use-rows";

interface SlotProps {
  at: number;
  taken: boolean;
  name: string;
  species: string;
  focus: RowFocus;
}

function Slot({ at, taken, name, species, focus }: SlotProps) {
  const empty = useText("save.machine_empty_slot");
  return (
    <button
      className={`gold-row machine-slot ${taken ? "" : "empty"}`}
      ref={focus.ref}
      onFocus={focus.onFocus}
      tabIndex={focus.tabIndex}
      onClick={() => send("save_machine_choose", at)}
    >
      <span className="machine-slot-name">{taken ? name : empty}</span>
      <span className="machine-slot-species">{useText(species)}</span>
    </button>
  );
}

/** Where a partner is kept. */
export function MachineSlots() {
  const count = Math.max(1, useSetting("save_machine.slots") ?? 0);
  const chosen = Math.min(useSetting("save_machine.chosen_slot") ?? 0, count - 1);
  const taken = usePlaces("save_machine.slot.<n>.taken");
  const names = usePlaces("save_machine.slot.<n>.name");
  const species = usePlaces("save_machine.slot.<n>.species");
  const rows = useRows(`${chosen}`);
  return (
    <div className="machine-box machine-slots">
      {Array.from({ length: count }, (_, at) => (
        <Slot
          key={at}
          at={at}
          taken={taken.on(`${at}`)}
          name={names.text(`${at}`)}
          species={species.text(`${at}`)}
          focus={rows.row(`${at}`)}
        />
      ))}
    </div>
  );
}
