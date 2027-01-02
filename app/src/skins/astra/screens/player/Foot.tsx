import { Key, Prompt } from "../../../../parts/Prompt";
import type { Mode, Tab } from "../../../../screens/pause/player/tabs";
import { SHARED } from "./pages";
import { usePlayerText } from "./texts";
import { TreePrompts } from "./tree/TreePrompts";

interface FootProps {
  tab: Tab;
  mode: Mode;
  /** Whether the page has something to choose. */
  chooses: boolean;
  onTools: () => void;
  onBack: () => void;
}

/** What the keys do now. */
export function Foot({ tab, mode, chooses, onTools, onBack }: FootProps) {
  const game = usePlayerText("game", "pause_menu.title.tools");
  const medals = usePlayerText("medals", "pause_menu.player_medals");
  return (
    <div className="astra-player-foot">
      <button className="astra-player-key" tabIndex={-1} onClick={onTools}>
        <div className="prompt">
          <Key action="menu" />
          <span>{game}</span>
        </div>
      </button>
      <div className="astra-player-space" />
      {mode !== "opened" && (
        <Prompt back="tab_previous" action="tab_next" text="pause_menu.hint.tabs" />
      )}
      {tab === "player" && <ProfilePrompt choosing={mode === "cursor"} medals={medals} />}
      {tab === "chart" && <TreePrompts mode={mode} />}
      {SHARED.has(tab) && chooses && <Prompt action="confirm" text="pause_menu.chart_select" />}
      <button className="astra-player-key" tabIndex={-1} onClick={onBack}>
        <Prompt action="cancel" text="common.back" />
      </button>
    </div>
  );
}

/** The medals, and from them the collections they belong to. */
function ProfilePrompt({ choosing, medals }: { choosing: boolean; medals: string }) {
  if (choosing) return <Prompt action="confirm" text="collections.open" />;
  return (
    <div className="prompt">
      <Key action="confirm" />
      <span>{medals}</span>
    </div>
  );
}
