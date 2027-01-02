import { useText } from "../../../../contract/text";
import type { RowFocus } from "../../../../parts/use-rows";

/** What is told of each mode, in the same order, so that they compare line by line. */
const FACTS = ["species", "battle", "options", "chance", "start"] as const;
/** The modes of the game itself, which are told fact by fact. */
const OWN: readonly string[] = ["classic", "folder"];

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
  const own = OWN.includes(mode.id);
  return (
    <button className="astra-mode" {...focus} onClick={onChoose}>
      <span className="astra-mode-name">{useText(mode.name)}</span>
      <span className="astra-mode-for">
        {useText(own ? `orion.modes.${mode.id}.for` : mode.about)}
      </span>
      {own && FACTS.map((fact) => <Fact key={fact} mode={mode.id} fact={fact} />)}
    </button>
  );
}

function Fact({ mode, fact }: { mode: string; fact: string }) {
  const label = useText(`orion.modes.${fact}`);
  const value = useText(`orion.modes.${mode}.${fact}`);
  return (
    <div className="astra-mode-fact">
      <span className="astra-mode-label">{label}</span>
      <span className="astra-mode-value">{value}</span>
    </div>
  );
}
