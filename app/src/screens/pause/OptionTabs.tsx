import { useText } from "../../contract/text";
import { Key } from "../../parts/Prompt";
import { TABS } from "../../contract/screens/pause_menu/options";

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
    </div>
  );
}
