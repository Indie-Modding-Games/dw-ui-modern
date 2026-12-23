import { useEffect } from "react";
import { useStep } from "../../contract/game";
import { useText } from "../../contract/text";
import { Bar, percentOf } from "../../parts/Bar";
import { ValueArrow } from "../../parts/ValueArrow";
import type { RowFocus } from "../../parts/use-rows";
import { change, type Option, STYLE_ROW } from "./options";
import { useOptionValue } from "./use-option-value";
import type { ValueColumn } from "./use-value-column";

interface OptionRowProps {
  option: Option;
  locked: boolean;
  focused: boolean;
  focus: RowFocus;
  column: ValueColumn;
}

function useValueText(option: Option, value: string): string {
  const { key, values } = option.textOf(value);
  const text = useText(key, values);
  if (option.kind === "range") return value;
  return key === "" ? String(values?.name ?? value) : text;
}

/** The space the widest value of the column takes. */
const Rulers = ({ of: texts }: { of: readonly string[] }) =>
  texts.map((text) => (
    <span key={text} className="value-ruler">
      {text}
    </span>
  ));

export function OptionRow({ option, locked, focused, focus, column }: OptionRowProps) {
  const value = useOptionValue(option);
  const text = useValueText(option, value);
  const { kind, min, max } = option;
  const number = Number(value);
  const turns = kind === "list" || kind === "range";
  const on = kind === "toggle" && value === "true";

  const turn = (by: number, clamp: boolean) =>
    option.turn ? option.turn(value, by) : change(option, by, clamp);
  const press = (by: number) => () => turn(by, true);
  const group = option.name === STYLE_ROW ? "style-head" : option.styled ? "styled" : "";

  const { rulers, report } = column;
  const inColumn = kind !== "range";
  useEffect(() => {
    if (!inColumn) return undefined;
    report(option.name, text);
    return () => report(option.name, "");
  }, [text]);

  useStep((step) => {
    if (focused && !locked && (step === "left" || step === "right")) {
      turn(step === "left" ? -1 : 1, true);
    }
  });

  return (
    <button
      className={`entry short option ${option.name} ${kind} ${group} ${locked ? "locked" : ""}`}
      ref={focus.ref}
      onFocus={focus.onFocus}
      tabIndex={focus.tabIndex}
      onClick={() => !locked && turn(1, false)}
    >
      <span className="entry-text">{useText(option.label)}</span>
      <div className="control">
        {turns && (
          <ValueArrow to="left" onPress={press(-1)} ended={kind === "range" && number <= min} />
        )}
        {kind === "range" && <Bar look="range-bar" fill={percentOf(number, min, max)} />}
        <div className={`option-value ${on ? "on" : ""}`}>
          <span>{text}</span>
          {kind === "list" && <Rulers of={rulers} />}
        </div>
        {inColumn && !turns && <Rulers of={rulers} />}
        {turns && (
          <ValueArrow to="right" onPress={press(1)} ended={kind === "range" && number >= max} />
        )}
      </div>
    </button>
  );
}
