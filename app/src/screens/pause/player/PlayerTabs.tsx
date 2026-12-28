import { send, useSetting } from "../../../contract/game";
import { useText } from "../../../contract/text";
import { FitText } from "../../../parts/FitText";
import type { Face } from "../../../parts/text-width";
import { type PerSkin, useSkin } from "../../../skins/use-skin";
import { PLAYER_LOOK, type Tab } from "./tabs";

/** What six tabs take: more of them are narrower. */
const ROW = 1044;
const SIDES = 42;

interface Label {
  /** The most a word takes; a tab as wide as its word has no limit. */
  room: number;
  face: Face;
  size: number;
}

const LABELS: PerSkin<Label> = {
  pixel: { room: 132, face: "body", size: 30 },
  astra: { room: Number.POSITIVE_INFINITY, face: "small", size: 26 },
};

interface PlayerTabProps {
  text: string;
  look?: string;
  /** How many tabs there are. */
  count: number;
  onChoose: () => void;
}

function PlayerTab({ text, look = "", count, onChoose }: PlayerTabProps) {
  const { room, ...letters } = useSkin(LABELS);
  const narrow = Number.isFinite(room) ? Math.min(room, Math.floor(ROW / count) - SIDES) : room;
  return (
    <button className={`player-tab ${look}`} tabIndex={-1} onClick={onChoose}>
      <FitText text={useText(text)} room={narrow} {...letters} held="center" />
    </button>
  );
}

interface PlayerTabsProps {
  tabs: readonly Tab[];
  tab: Tab;
  onTab: (tab: Tab) => void;
  onBack: () => void;
}

export function PlayerTabs({ tabs, tab, onTab, onBack }: PlayerTabsProps) {
  const { city, keys } = useSkin(PLAYER_LOOK);
  const dressed = useSetting("tamer_look.offered") === true;
  const count = tabs.length + (dressed ? 1 : 0);
  const wordOf = (one: Tab) => {
    if (one === "player") return "pause_menu.player";
    return one === "city" ? city : `pause_menu.player_tab_${one}`;
  };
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
      {keys && <PlayerTab text="common.back" look="leave" count={count} onChoose={onBack} />}
    </div>
  );
}
