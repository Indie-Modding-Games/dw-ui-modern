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
  const whole = useText(text, { value });
  const at = value === "" ? whole.length : whole.lastIndexOf(value);
  return (
    <Entry id={id} focus={focus} onChoose={onChoose}>
      <div className="rule-line">
        <span>{whole.slice(0, at)}</span>
        <span className="rule-value">{value}</span>
        <span>{whole.slice(at + value.length)}</span>
      </div>
    </Entry>
  );
}

export function SwitchEntry({ on, ...entry }: Omit<RuleEntryProps, "value"> & { on: boolean }) {
  return <RuleEntry {...entry} value={useText(on ? "common.yes" : "common.no")} />;
}
