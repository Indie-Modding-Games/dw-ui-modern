import { useEffect, useState } from "react";
import { useActive } from "../../../contract/active";
import { useCovered } from "../../../contract/covered";
import { cue, tell, useSetting, useStep } from "../../../contract/game";
import { useSkin } from "../../../skins/use-skin";
import type { PageProps } from "../pages";
import { CardsTab } from "./CardsTab";
import { ChartTab } from "./chart/ChartTab";
import { CityTab } from "./CityTab";
import { MedalsTab } from "./MedalsTab";
import { PerksTab } from "./PerksTab";
import { PlayerTabs } from "./PlayerTabs";
import { Profile } from "./Profile";
import { ToolsPanel } from "./ToolsPanel";
import { clamped, type Mode, PLAYER_LOOK, type Tab } from "./tabs";
import "../../../styles/player.css";

const SIDES: Readonly<Record<string, number>> = { left: -1, right: 1 };
const TAB_KEYS: Readonly<Record<string, number>> = { tab_previous: -1, tab_next: 1 };
const WITH_CURSOR = new Set<Tab>(["chart", "medals", "card", "city"]);

/** The tab left last time, for the option that remembers the place in the chart. */
let lastTab: Tab = "player";

const reportPortrait = (shown: boolean) => tell("report.pause_menu.portrait", { value: shown });

/** The game draws the player only while the page shows them. */
function usePlayerPortrait(shown: boolean): void {
  useEffect(() => {
    reportPortrait(shown);
    return () => reportPortrait(false);
  }, [shown]);
}

export function PlayerPages({ left, onOpen, onBack }: PageProps) {
  const { tabs: always, keys } = useSkin(PLAYER_LOOK);
  const perks = useSetting("player.perks.on") === true;
  const tabs: readonly Tab[] = perks ? [...always, "perks"] : always;
  const remembers = useSetting("remember_chart_place") === true;
  const [wanted, setTab] = useState<Tab>(remembers ? lastTab : "player");
  const tab = tabs.includes(wanted) ? wanted : "player";
  const [mode, setMode] = useState<Mode>("tabs");
  const [tools, setTools] = useState(left !== null);
  const active = useActive();
  const covered = useCovered();
  usePlayerPortrait(tab === "player" && !tools && active && !covered);

  const show = (next: Tab) => {
    lastTab = next;
    setMode("tabs");
    setTab(next);
  };
  const beside = (step: number) => {
    const next = tabs[clamped(tabs.indexOf(tab) + step, tabs.length)]!;
    if (next === tab) return;
    show(next);
    cue("move");
  };

  useStep((step) => {
    if (step === "menu") setTools(!tools);
    else if (tools) {
      if (step === "cancel") setTools(false);
    } else if (keys && mode !== "opened" && TAB_KEYS[step] !== undefined) beside(TAB_KEYS[step]);
    else if (mode !== "tabs") return;
    else if (SIDES[step] !== undefined) beside(SIDES[step]);
    else if (step === "confirm" && WITH_CURSOR.has(tab)) setMode("cursor");
    else if (step === "cancel") onBack();
  });

  if (tools) return <ToolsPanel left={left} onOpen={onOpen} onBack={() => setTools(false)} />;
  const props = { mode, onMode: setMode };
  return (
    <div className={`player-pages at-${tab} in-${mode}`}>
      <PlayerTabs tabs={tabs} tab={tab} onTab={show} onBack={onBack} />
      {tab === "player" && <Profile />}
      {tab === "chart" && <ChartTab {...props} />}
      {tab === "medals" && <MedalsTab {...props} />}
      {tab === "card" && <CardsTab {...props} />}
      {tab === "city" && <CityTab {...props} />}
      {tab === "perks" && <PerksTab />}
    </div>
  );
}
