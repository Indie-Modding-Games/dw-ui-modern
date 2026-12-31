import type { MouseEvent, ReactNode } from "react";
import { change, type Option } from "../../../../contract/screens/pause_menu/options";
import { useOptionValue } from "../../../../contract/screens/pause_menu/use-option-value";
import { useStilled } from "../../../../contract/screens/pause_menu/use-stilled";
import { useValueText } from "../../../../contract/screens/pause_menu/use-value-text";
import { useText } from "../../../../contract/text";
import { FitText } from "../../../../parts/FitText";
import { useSides } from "../../../../parts/use-ring";
import type { Rows } from "../../../../parts/use-rows";

const LABEL_ROOM = 500;
const VALUE_ROOM = 226;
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
  const turn = (by: number, clamp: boolean) => {
    if (fixed) return;
    if (option.turn) option.turn(value, by);
    else change(option, by, clamp);
  };
  useSides(rows, name, (by) => turn(by, true));

  return (
    <button
      className={`astra-setting ${fixed ? "fixed" : ""}`}
      {...rows.row(name)}
      onClick={() => (option.open ? option.open() : turn(1, false))}
    >
      <div className="astra-setting-label">
        <FitText text={useText(option.label)} room={LABEL_ROOM} size={LETTERS} />
      </div>
      {kind === "toggle" && <Switch on={value === "true"} text={text} />}
      {kind === "info" && <span className="astra-setting-info">{text}</span>}
      {(kind === "list" || kind === "range") && (
        <Turner onTurn={(by) => turn(by, true)}>
          {kind === "range" ? (
            <Level value={Number(value)} max={max} />
          ) : (
            <FitText text={text || MIXED} room={VALUE_ROOM} size={LETTERS} held="center" />
          )}
        </Turner>
      )}
    </button>
  );
}

function Switch({ on, text }: { on: boolean; text: string }) {
  return (
    <div className="astra-switch-place">
      <span className={`astra-switch-text ${on ? "on" : ""}`}>{text}</span>
      <div className={`astra-switch ${on ? "on" : ""}`}>
        <div className="astra-switch-knob" />
      </div>
    </div>
  );
}

interface TurnerProps {
  onTurn: (by: number) => void;
  children: ReactNode;
}

/** A value between the two arrows that change it. */
function Turner({ onTurn, children }: TurnerProps) {
  const press = (by: number) => (event: MouseEvent) => {
    event.stopPropagation();
    onTurn(by);
  };
  return (
    <div className="astra-turner">
      <div className="astra-turn" onClick={press(-1)}>
        <span>‹</span>
      </div>
      <div className="astra-turner-value">{children}</div>
      <div className="astra-turn" onClick={press(1)}>
        <span>›</span>
      </div>
    </div>
  );
}

/** A number as steps, the ones it has reached lit. */
function Level({ value, max }: { value: number; max: number }) {
  const steps = Array.from({ length: max }, (_, at) => at + 1);
  return (
    <div className="astra-level">
      {steps.map((step) => (
        <div key={step} className={`astra-level-step ${step <= value ? "on" : ""}`} />
      ))}
      <span className="astra-level-number">{String(value)}</span>
    </div>
  );
}
