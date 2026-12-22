import { useState } from "react";
import { cue, useStep } from "../../contract/game";
import { useText } from "../../contract/text";
import { Key } from "../../parts/Prompt";
import { TABS } from "./options";

/** The tab shown and how to pick another; the tab steps turn them while `active`. */
export function useTab(active: boolean): [string, (tab: string) => void] {
  const [tab, setTab] = useState<string>(TABS[0]);
  useStep((step) => {
    if (!active || (step !== "tab_previous" && step !== "tab_next")) return;
    const at = TABS.indexOf(tab as (typeof TABS)[number]) + (step === "tab_next" ? 1 : -1);
    setTab(TABS[(at + TABS.length) % TABS.length]!);
    cue("move");
  });
  return [tab, setTab];
}

export function Tabs({ tab, onPick }: { tab: string; onPick: (tab: string) => void }) {
  return (
    <div className="tabs">
      <Key action="tab_previous" />
      {TABS.map((name) => (
        <Tab key={name} name={name} selected={name === tab} onPick={onPick} />
      ))}
      <Key action="tab_next" />
    </div>
  );
}

interface TabProps {
  name: string;
  selected: boolean;
  onPick: (tab: string) => void;
}

function Tab({ name, selected, onPick }: TabProps) {
  return (
    <div className={`tab ${selected ? "selected" : ""}`} onClick={() => onPick(name)}>
      <span>{useText(`pause_menu.tab.${name}`)}</span>
      <div className="tab-line" />
    </div>
  );
}
