import { send, useSetting } from "../../../contract/game";
import { useText } from "../../../contract/text";
import { FitText } from "../../../parts/FitText";
import type { Tab } from "./tabs";

/** What six tabs take: more of them are narrower. */
const ROW = 1044;
const SIDES = 42;
const MOST = 132;
const LETTERS = 30;

interface PlayerTabProps {
  text: string;
  look?: string;
  /** How many tabs there are. */
  count: number;
  onChoose: () => void;
}

function PlayerTab({ text, look = "", count, onChoose }: PlayerTabProps) {
  const room = Math.min(MOST, Math.floor(ROW / count) - SIDES);
  return (
    <button className={`player-tab ${look}`} tabIndex={-1} onClick={onChoose}>
      <FitText text={useText(text)} room={room} size={LETTERS} held="center" />
    </button>
  );
}

const wordOf = (tab: Tab) =>
  tab === "player" ? "pause_menu.player" : `pause_menu.player_tab_${tab}`;

interface PlayerTabsProps {
  tabs: readonly Tab[];
  tab: Tab;
  onTab: (tab: Tab) => void;
}

export function PlayerTabs({ tabs, tab, onTab }: PlayerTabsProps) {
  const dressed = useSetting("tamer_look.offered") === true;
  const count = tabs.length + (dressed ? 1 : 0);
  return (
    <div className="player-tabs">
      {tabs.map((one) => (
        <PlayerTab
          key={one}
          text={wordOf(one)}
          count={count}
          look={one === tab ? "selected" : ""}
          onChoose={() => onTab(one)}
        />
      ))}
      {dressed && (
        <PlayerTab text="tamer_look.tab" count={count} onChoose={() => send("tamer_look_open")} />
      )}
    </div>
  );
}
