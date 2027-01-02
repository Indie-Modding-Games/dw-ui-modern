import { useEffect, useRef, useState } from "react";
import { useActive } from "../../../contract/active";
import { useCovered } from "../../../contract/covered";
import { cue, tell, useSetting, useStep } from "../../../contract/game";
import type { PageProps } from "../pages";
import { clamped, type Mode, type Tab } from "./tabs";

const SIDES: Readonly<Record<string, number>> = { left: -1, right: 1 };
const TAB_KEYS: Readonly<Record<string, number>> = { tab_previous: -1, tab_next: 1 };

/** The confirm that opened the pages is not one of theirs: it can arrive once they are there. */
const SETTLES_MS = 200;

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

/** How the window of a skin goes about the pages. */
export interface PagesLook {
  /** The perks come after them, in a game that has them. */
  tabs: readonly Tab[];
  /** Those with something to choose inside. */
  withCursor: ReadonlySet<Tab>;
  /** The tab keys turn the pages from anywhere, and not only the sides of the row of tabs. */
  keys: boolean;
}

export interface PlayerPagesState {
  tabs: readonly Tab[];
  tab: Tab;
  show: (tab: Tab) => void;
  mode: Mode;
  setMode: (mode: Mode) => void;
  /** Whether the commands of the game are open instead of the pages. */
  tools: boolean;
  setTools: (open: boolean) => void;
}

/** Which page of the player is open, and what takes the steps. */
export function usePlayerPages(
  { tabs: always, withCursor, keys }: PagesLook,
  { left, onBack }: Pick<PageProps, "left" | "onBack">,
): PlayerPagesState {
  const perks = useSetting("player.perks.on") === true;
  const tabs: readonly Tab[] = perks ? [...always, "perks"] : always;
  const remembers = useSetting("remember_chart_place") === true;
  const [wanted, setTab] = useState<Tab>(remembers ? lastTab : "player");
  const tab = tabs.includes(wanted) ? wanted : "player";
  const [mode, setMode] = useState<Mode>("tabs");
  const [tools, setTools] = useState(left !== null);
  const settled = useRef(Date.now());
  if (tools) settled.current = Date.now();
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
    else if (step === "confirm") {
      if (withCursor.has(tab) && Date.now() - settled.current >= SETTLES_MS) setMode("cursor");
    } else if (step === "cancel") onBack();
  });

  return { tabs, tab, show, mode, setMode, tools, setTools };
}
