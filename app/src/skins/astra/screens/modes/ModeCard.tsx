import { useText } from "../../../../contract/text";
import type { RowFocus } from "../../../../parts/use-rows";

/** What is told of each mode, in the same order, so that they compare line by line. */
const FACTS = ["species", "battle", "options", "chance", "start"] as const;
const COMPARED: readonly string[] = ["classic", "folder"];
/** What the game says already in another place. */
const SAID: Readonly<Record<string, string>> = {
  battle: "controls.group.battle",
  "classic.chance": "common.no",
};
const keyOf = (fact: string): string => SAID[fact] ?? `new_game_mode.${fact}`;

export interface Mode {
  id: string;
  /** The keys of the game's texts. */
  name: string;
  about: string;
}

interface ModeCardProps {
  mode: Mode;
  focus: RowFocus;
  onChoose: () => void;
}

/** A mode with what sets it apart. One that a mod adds has the line that the mod gives it. */
export function ModeCard({ mode, focus, onChoose }: ModeCardProps) {
  const compared = COMPARED.includes(mode.id);
  return (
    <button className="astra-mode" {...focus} onClick={onChoose}>
      <span className="astra-mode-name">{useText(mode.name)}</span>
      <span className="astra-mode-for">
        {useText(compared ? keyOf(`${mode.id}.for`) : mode.about)}
      </span>
      {compared && FACTS.map((fact) => <Fact key={fact} mode={mode.id} fact={fact} />)}
    </button>
  );
}

function Fact({ mode, fact }: { mode: string; fact: string }) {
  return (
    <div className="astra-mode-fact">
      <span className="astra-mode-label">{useText(keyOf(fact))}</span>
      <span className="astra-mode-value">{useText(keyOf(`${mode}.${fact}`))}</span>
    </div>
  );
}
