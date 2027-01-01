import { change, LANGUAGE_ROW, type Option } from "../../../../contract/screens/pause_menu/options";
import { useOptionValue } from "../../../../contract/screens/pause_menu/use-option-value";
import { useStilled } from "../../../../contract/screens/pause_menu/use-stilled";
import { useValueText } from "../../../../contract/screens/pause_menu/use-value-text";
import { useText } from "../../../../contract/text";
import { FitText } from "../../../../parts/FitText";
import { Flag } from "../../../../parts/Flag";
import { useSides } from "../../../../parts/use-ring";
import type { Rows } from "../../../../parts/use-rows";
import { Turner } from "../../../../parts/Turner";
import "../../../../styles/value-rows.css";

const LABEL_ROOM = 500;
const VALUE_ROOM = 226;
/** Beside a flag. */
const NAME_ROOM = 178;
const LETTERS = 25;
/** What the style reads while its options are of both. */
const MIXED = "–";

interface SettingRowProps {
  option: Option;
  locked: boolean;
  rows: Rows;
}

export function SettingRow({ option, locked, rows }: SettingRowProps) {
  const value = useOptionValue(option);
  const stilled = useStilled(option);
  const fixed = locked || stilled;
  const text = useValueText(option, stilled ? "off" : value);
  const { kind, max, name } = option;
  const flagged = name === LANGUAGE_ROW;
  const turn = (by: number, clamp: boolean) => {
    if (fixed) return;
    if (option.turn) option.turn(value, by);
    else change(option, by, clamp);
  };
  useSides(rows, name, (by) => turn(by, true));

  return (
    <button
      className={`value-row ${fixed ? "fixed" : ""}`}
      {...rows.row(name)}
      onClick={() => (option.open ? option.open() : turn(1, false))}
    >
      <div className="value-row-label">
        <FitText text={useText(option.label)} room={LABEL_ROOM} size={LETTERS} />
      </div>
      {kind === "toggle" && <Switch on={value === "true"} text={text} />}
      {kind === "info" && <span className="value-row-info">{text}</span>}
      {(kind === "list" || kind === "range") && (
        <Turner onTurn={(by) => turn(by, true)}>
          {kind === "range" ? (
            <Level value={Number(value)} max={max} />
          ) : (
            <>
              {flagged && <Flag of={value} look="astra-setting-flag" />}
              <div className={flagged ? "astra-setting-named" : ""}>
                <FitText
                  text={text || MIXED}
                  room={flagged ? NAME_ROOM : VALUE_ROOM}
                  size={LETTERS}
                  held={flagged ? "left" : "center"}
                />
              </div>
            </>
          )}
        </Turner>
      )}
    </button>
  );
}

function Switch({ on, text }: { on: boolean; text: string }) {
  return (
    <div className="value-switch-place">
      <span className={`value-switch-text ${on ? "on" : ""}`}>{text}</span>
      <div className={`value-switch ${on ? "on" : ""}`}>
        <div className="value-switch-knob" />
      </div>
    </div>
  );
}

/** A number as steps, the ones it has reached lit. */
function Level({ value, max }: { value: number; max: number }) {
  const steps = Array.from({ length: max }, (_, at) => at + 1);
  return (
    <div className="value-level">
      {steps.map((step) => (
        <div key={step} className={`value-level-step ${step <= value ? "on" : ""}`} />
      ))}
      <span className="value-level-number">{String(value)}</span>
    </div>
  );
}
