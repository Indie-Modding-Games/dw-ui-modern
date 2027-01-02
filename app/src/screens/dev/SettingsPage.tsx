import { getState } from "@adoriona/orion-host";
import { send, useSetting } from "../../contract/game";
import { useText } from "../../contract/text";
import { FitText } from "../../parts/FitText";
import { SideScroll, SideStart, useTopRow } from "../../parts/SideScroll";
import { useStepFrom } from "../../parts/use-ring";
import type { Rows } from "../../parts/use-rows";
import { change, type Option, reset } from "../../contract/screens/pause_menu/options";
import { useDeveloperOptions } from "../../contract/screens/pause_menu/use-developer-options";
import { useOptionValue } from "../../contract/screens/pause_menu/use-option-value";
import { useValueText } from "../../contract/screens/pause_menu/use-value-text";
import { Step } from "./Controls";
import type { PageProps } from "./page";

const SHOWN = 10;
const NAME = { list: 510, toggle: 590, alone: 780 };
const VALUE = { list: 210, toggle: 90 };
const RESET = "options-reset";
const SWITCHES = ["dev_tools", "free_exploration"] as const;
const LABELS = { dev_tools: "dev_menu.dev_tools", free_exploration: "dev_menu.exploration" };
type SwitchName = (typeof SWITCHES)[number];

/** A label written for "name: value", without its colon. */
const bare = (text: string): string => text.replace(/[\s:：]+$/, "");

interface SettingRowProps {
  id: string;
  name: string;
  value: string;
  on: boolean;
  rows: Rows;
  onChoose: () => void;
  /** For one with more than two values. */
  onStep?: (by: number) => void;
}

function SettingRow({ id, name, value, on, rows, onChoose, onStep }: SettingRowProps) {
  const kind = onStep ? "list" : "toggle";
  return (
    <button
      className={`dev-row dev-setting ${kind} ${on ? "on" : ""}`}
      {...rows.row(id)}
      onClick={onChoose}
    >
      <div className="dev-setting-name">
        <FitText text={bare(name)} room={NAME[kind]} size={18} />
      </div>
      {onStep && <Step by={-1} onStep={onStep} />}
      <div className="dev-setting-value" style={{ width: VALUE[kind] }}>
        <FitText text={value} room={VALUE[kind]} size={18} held="center" />
      </div>
      {onStep && <Step by={1} onStep={onStep} />}
    </button>
  );
}

function SwitchRow({ name, rows }: { name: SwitchName; rows: Rows }) {
  const on = useSetting(name) === true;
  return (
    <SettingRow
      id={name}
      name={useText(LABELS[name], { value: "" })}
      value={useText(on ? "dev_menu.on" : "dev_menu.off")}
      on={on}
      rows={rows}
      onChoose={() => send(name, !on)}
    />
  );
}

function OptionRow({ option, rows }: { option: Option; rows: Rows }) {
  const value = useOptionValue(option);
  const toggle = option.kind === "toggle";
  return (
    <SettingRow
      id={option.name}
      name={useText(option.label)}
      value={useValueText(option, value)}
      on={toggle && value === "true"}
      rows={rows}
      onChoose={() => change(option, 1, false)}
      onStep={toggle ? undefined : (by) => change(option, by, true)}
    />
  );
}

/** The switches of who makes the game and the options that the options page leaves out. */
export function SettingsPage({ rows, asks, entry }: PageProps) {
  const options = useDeveloperOptions();
  const all: readonly string[] = [...SWITCHES, ...options.map(({ name }) => name), RESET];
  const top = useTopRow(all.indexOf(rows.focused), SHOWN, all.length);
  const label = useText("pause_menu.options_reset");
  entry.current = () => all[0]!;

  useStepFrom(rows, (step, from) => {
    const at = all.indexOf(from);
    if (at < 0) return;
    if (step === "up" && at === 0) rows.focus(all.at(-1)!);
    else if (step === "down" && at === all.length - 1) rows.focus(all[0]!);
    else if (step === "left" || step === "right") {
      rows.focus(from);
      const option = options.find(({ name }) => name === from);
      const name = SWITCHES.find((one) => one === from);
      if (option) change(option, step === "left" ? -1 : 1, true);
      else if (name) send(name, getState(`setting.${name}`) !== true);
    }
  });

  const resetAll = () => {
    reset(options);
    asks.say({ key: "pause_menu.options_reset" });
  };
  return (
    <div className="dev-page dev-settings">
      <div className="dev-options side-window">
        <SideStart />
        {SWITCHES.map((name) => (
          <SwitchRow key={name} name={name} rows={rows} />
        ))}
        {options.map((option) => (
          <OptionRow key={option.name} option={option} rows={rows} />
        ))}
        <button className="dev-row dev-setting" {...rows.row(RESET)} onClick={resetAll}>
          <div className="dev-setting-name">
            <FitText text={bare(label)} room={NAME.alone} size={18} />
          </div>
        </button>
      </div>
      <SideScroll top={top} shown={SHOWN} total={all.length} />
    </div>
  );
}
