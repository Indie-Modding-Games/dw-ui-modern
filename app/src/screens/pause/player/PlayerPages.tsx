import type { PageProps } from "../pages";
import { CardsTab } from "./CardsTab";
import { ChartTab } from "./chart/ChartTab";
import { CityTab } from "./CityTab";
import { MedalsTab } from "./MedalsTab";
import { PerksTab } from "./PerksTab";
import { PlayerTabs } from "./PlayerTabs";
import { Profile } from "./Profile";
import { ToolsPanel } from "./ToolsPanel";
import { type PagesLook, usePlayerPages } from "./use-player-pages";
import "../../../styles/player.css";

const LOOK: PagesLook = {
  tabs: ["player", "chart", "medals", "card", "city"],
  withCursor: new Set(["chart", "medals", "card", "city"]),
  keys: false,
};

export function PlayerPages({ left, onOpen, onBack }: PageProps) {
  const pages = usePlayerPages(LOOK, { left, onBack });
  const { tabs, tab, show, mode, setMode, tools, setTools } = pages;
  if (tools) return <ToolsPanel left={left} onOpen={onOpen} onBack={() => setTools(false)} />;
  const props = { mode, onMode: setMode };
  return (
    <div className={`player-pages at-${tab} in-${mode}`}>
      <PlayerTabs tabs={tabs} tab={tab} onTab={show} />
      {tab === "player" && <Profile />}
      {tab === "chart" && <ChartTab {...props} />}
      {tab === "medals" && <MedalsTab {...props} />}
      {tab === "card" && <CardsTab {...props} />}
      {tab === "city" && <CityTab {...props} />}
      {tab === "perks" && <PerksTab />}
    </div>
  );
}
