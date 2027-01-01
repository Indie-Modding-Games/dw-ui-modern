import { useEffect } from "react";
import { useText } from "../../contract/text";
import { Bar, percentOf } from "../../parts/Bar";
import { FitLabel } from "../../parts/FitLabel";
import { ValueArrow } from "../../parts/ValueArrow";
import { useSides } from "../../parts/use-ring";
import type { Rows } from "../../parts/use-rows";
import { change, type Option, STYLE_ROW } from "../../contract/screens/pause_menu/options";
import { useOptionValue } from "../../contract/screens/pause_menu/use-option-value";
import { useStilled } from "../../contract/screens/pause_menu/use-stilled";
import type { OptionRoom } from "./option-room";
import { useValueText } from "../../contract/screens/pause_menu/use-value-text";

interface OptionRowProps {
  option: Option;
  locked: boolean;
  rows: Rows;
  room: OptionRoom;
  /** Says what the value reads, for the column of values to be as wide as its widest. */
  report: (name: string, text: string) => void;
}

export function OptionRow({ option, locked, rows, room, report }: OptionRowProps) {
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

  const inColumn = kind === "list" || kind === "info";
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
      <span className="entry-cursor" />
      <div className="entry-text">
        <FitLabel text={useText(option.label)} room={room.labelOf(option)} />
      </div>
      <div className="control" style={turns ? undefined : { width: room.control }}>
        {turns && (
          <ValueArrow to="left" onPress={press(-1)} ended={kind === "range" && number <= min} />
        )}
        {kind === "range" && <Bar look="range-bar" fill={percentOf(number, min, max)} />}
        <div
          className={`option-value ${on ? "on" : ""}`}
          style={inColumn ? { width: room.value } : undefined}
        >
          <span>{text}</span>
        </div>
        {turns && (
          <ValueArrow to="right" onPress={press(1)} ended={kind === "range" && number >= max} />
        )}
      </div>
    </button>
  );
}
