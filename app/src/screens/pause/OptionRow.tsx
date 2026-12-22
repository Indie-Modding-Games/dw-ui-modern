import { useHostState } from "@adoriona/orion-react";
import type { MouseEvent } from "react";
import type { StateKey } from "@adoriona/orion-host";
import { useStep } from "../../contract/game";
import { useText } from "../../contract/text";
import { Bar, percentOf } from "../../parts/Bar";
import type { RowFocus } from "../../parts/use-rows";
import { change, type Option, valueOf } from "./options";

interface OptionRowProps {
  option: Option;
  locked: boolean;
  focused: boolean;
  focus: RowFocus;
}

function useValueText(option: Option, value: string): string {
  const { key, values } = option.textOf(value);
  const text = useText(key, values);
  if (option.kind === "range") return value;
  return key === "" ? String(values?.name ?? value) : text;
}

function Arrow({ option, step, ended }: { option: Option; step: number; ended: boolean }) {
  const onClick = (event: MouseEvent) => {
    event.stopPropagation();
    change(option, step, true);
  };
  return (
    <div className={`arrow ${ended ? "ended" : ""}`} onClick={onClick}>
      <span>{step < 0 ? "‹" : "›"}</span>
    </div>
  );
}

export function OptionRow({ option, locked, focused, focus }: OptionRowProps) {
  const value = valueOf(option, useHostState(`setting.${option.name}` as StateKey));
  const text = useValueText(option, value);
  const { kind, min, max } = option;
  const number = Number(value);
  const on = kind === "toggle" && value === "true";

  useStep((step) => {
    if (focused && !locked && (step === "left" || step === "right")) {
      change(option, step === "left" ? -1 : 1, true);
    }
  });

  return (
    <button
      className={`entry short option ${option.name} ${kind} ${locked ? "locked" : ""}`}
      ref={focus.ref}
      onFocus={focus.onFocus}
      onClick={() => !locked && change(option, 1, false)}
    >
      <div className="entry-mark" />
      <span className="entry-text">{useText(option.label)}</span>
      <div className="control">
        {kind !== "toggle" && (
          <Arrow option={option} step={-1} ended={kind === "range" && number <= min} />
        )}
        {kind === "range" && <Bar look="range-bar" fill={percentOf(number, min, max)} />}
        <div className={`option-value ${on ? "on" : ""}`}>
          <span>{text}</span>
        </div>
        {kind !== "toggle" && (
          <Arrow option={option} step={1} ended={kind === "range" && number >= max} />
        )}
      </div>
    </button>
  );
}
