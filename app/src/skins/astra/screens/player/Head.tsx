import { useText } from "../../../../contract/text";
import type { Tab } from "../../../../screens/pause/player/tabs";
import { usePlayerText } from "./texts";

interface HeadProps {
  tabs: readonly Tab[];
  tab: Tab;
  /** Whether the steps are for the tabs, and not for what is in the page. */
  here: boolean;
  onTab: (tab: Tab) => void;
}

/** Whose window it is, and its pages. */
export function Head({ tabs, tab, here, onTab }: HeadProps) {
  return (
    <div className="astra-player-box head">
      <span className="astra-player-heading">{useText("pause_menu.title.player")}</span>
      {tabs.map((one) => (
        <PageTab
          key={one}
          name={one}
          look={`${one === tab ? "on" : ""} ${here ? "here" : ""}`}
          onPick={() => onTab(one)}
        />
      ))}
    </div>
  );
}

function PageTab({ name, look, onPick }: { name: Tab; look: string; onPick: () => void }) {
  const profile = usePlayerText("profile", "pause_menu.player");
  const text = useText(`pause_menu.player_tab_${name}`);
  return (
    <button className={`astra-player-tab ${look}`} tabIndex={-1} onClick={onPick}>
      {name === "player" ? profile : text}
    </button>
  );
}
