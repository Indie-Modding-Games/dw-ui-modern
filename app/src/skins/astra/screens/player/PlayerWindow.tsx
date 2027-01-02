import { CardsTab } from "../../../../screens/pause/player/CardsTab";
import { CityTab } from "../../../../screens/pause/player/CityTab";
import { PerksTab } from "../../../../screens/pause/player/PerksTab";
import { ToolsPanel } from "../../../../screens/pause/player/ToolsPanel";
import { usePlayerPages } from "../../../../screens/pause/player/use-player-pages";
import type { PageProps } from "../../../../screens/pause/pages";
import { Foot } from "./Foot";
import { Head } from "./Head";
import { LOOK, SHARED, WITH_CURSOR } from "./pages";
import { ProfilePage } from "./ProfilePage";
import { TreePage } from "./tree/TreePage";
import "../../../../styles/player.css";
import "./player.css";

/** The player's pages in one window, which keeps its size and its foot from page to page. */
export function PlayerWindow({ left, onOpen, onBack }: PageProps) {
  const pages = usePlayerPages(LOOK, { left, onBack });
  const { tabs, tab, show, mode, setMode, tools, setTools } = pages;
  if (tools) return <ToolsPanel left={left} onOpen={onOpen} onBack={() => setTools(false)} />;
  const props = { mode, onMode: setMode };
  const back = () => {
    if (mode === "tabs") onBack();
    else setMode(mode === "opened" ? "cursor" : "tabs");
  };
  return (
    <div className="astra-player">
      <Head tabs={tabs} tab={tab} here={mode === "tabs"} onTab={show} />
      {tab === "player" && <ProfilePage {...props} onTab={show} />}
      {tab === "chart" && <TreePage {...props} />}
      {SHARED.has(tab) && (
        <div className="astra-player-box shared">
          <div key={tab} className={`astra-player-shared at-${tab}`}>
            {tab === "card" && <CardsTab {...props} />}
            {tab === "city" && <CityTab {...props} />}
            {tab === "perks" && <PerksTab />}
          </div>
        </div>
      )}
      <Foot
        tab={tab}
        mode={mode}
        chooses={WITH_CURSOR.has(tab)}
        onTools={() => setTools(true)}
        onBack={back}
      />
    </div>
  );
}
