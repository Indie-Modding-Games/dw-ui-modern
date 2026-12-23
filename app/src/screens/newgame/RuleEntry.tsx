import { useText } from "../../contract/text";
import { Entry } from "../../parts/Entry";
import type { RowFocus } from "../../parts/use-rows";

interface RuleEntryProps {
  id: string;
  /** The key of a text with its {value}. */
  text: string;
  value: string;
  focus: RowFocus;
  onChoose: () => void;
}

export function RuleEntry({ id, text, value, focus, onChoose }: RuleEntryProps) {
  return (
    <Entry id={id} focus={focus} onChoose={onChoose}>
      <span className="entry-text">{useText(text, { value })}</span>
    </Entry>
  );
}

export function SwitchEntry({ on, ...entry }: Omit<RuleEntryProps, "value"> & { on: boolean }) {
  return <RuleEntry {...entry} value={useText(on ? "common.yes" : "common.no")} />;
}
