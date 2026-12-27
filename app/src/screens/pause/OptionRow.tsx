import { useEffect } from "react";
import { useText } from "../../contract/text";
import { Bar, percentOf } from "../../parts/Bar";
import { ValueArrow } from "../../parts/ValueArrow";
import { useSides } from "../../parts/use-ring";
import type { Rows } from "../../parts/use-rows";
import { change, type Option, STYLE_ROW } from "./options";
import { useOptionValue } from "./use-option-value";
import { useStilled } from "./use-stilled";
import type { ValueColumn } from "./use-value-column";
import { useValueText } from "./use-value-text";

interface OptionRowProps {
  option: Option;
  locked: boolean;
  rows: Rows;
  column: ValueColumn;
}

/** The space the widest value of the column takes. */
const Rulers = ({ of: texts }: { of: readonly string[] }) =>
  texts.map((text) => (
    <span key={text} className="value-ruler">
      {text}
    </span>
  ));

export function OptionRow({ option, locked, rows, column }: OptionRowProps) {
  const value = useOptionValue(option);
  const stilled = useStilled(option);
  const fixed = locked || stilled;
  const text = useValueText(option, stilled ? "off" : value);
  const { kind, min, max } = option;
  const number = Number(value);
  const turns = kind === "list" || kind === "range";
  const on = kind === "toggle" && value === "true";

  const turn = (by: number, clamp: boolean) =>
    option.turn ? option.turn(value, by) : change(option, by, clamp);
  const choose = option.open ?? (() => turn(1, false));
  const press = (by: number) => () => {
    if (!fixed) turn(by, true);
  };
  const group = option.name === STYLE_ROW ? "style-head" : option.styled ? "styled" : "";

  const { rulers, report } = column;
  const inColumn = kind !== "range";
  useEffect(() => {
    if (!inColumn) return undefined;
    report(option.name, text);
    return () => report(option.name, "");
  }, [text]);

  useSides(rows, option.name, (by) => {
    if (!fixed) turn(by, true);
  });

  const focus = rows.row(option.name);
  return (
    <button
      className={`entry short option option-${option.name} ${kind} ${group} ${locked ? "locked" : ""}`}
      {...focus}
      onClick={() => !fixed && choose()}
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
