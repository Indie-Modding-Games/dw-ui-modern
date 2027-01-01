import { useText } from "../../../../contract/text";
import type { RowFocus } from "../../../../parts/use-rows";
import { useModeText } from "./texts";

/** What is told of each mode, in the same order, so that they compare line by line. */
const FACTS = ["species", "battle", "options", "chance", "start"] as const;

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
  return (
    <button className="astra-mode" {...focus} onClick={onChoose}>
      <span className="astra-mode-name">{useText(mode.name)}</span>
      <span className="astra-mode-for">{useModeText(`${mode.id}.for`, mode.about)}</span>
      {FACTS.map((fact) => (
        <Fact key={fact} mode={mode.id} fact={fact} />
      ))}
    </button>
  );
}

function Fact({ mode, fact }: { mode: string; fact: string }) {
  const label = useModeText(fact);
  const value = useModeText(`${mode}.${fact}`);
  if (value === "") return null;
  return (
    <div className="astra-mode-fact">
      <span className="astra-mode-label">{label}</span>
      <span className="astra-mode-value">{value}</span>
    </div>
  );
}
