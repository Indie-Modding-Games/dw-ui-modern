import { useRef } from "react";
import { cue, send, useSetting } from "../../contract/game";
import { Scrim } from "../../parts/Scrim";
import { useStepFrom } from "../../parts/use-ring";
import { type Rows, useRows } from "../../parts/use-rows";
import { DevFoot } from "./DevFoot";
import { DevHead } from "./DevHead";
import { DevNav } from "./DevNav";
import { GridPage } from "./GridPage";
import { useKept } from "./kept";
import type { PageProps } from "./page";
import { PartnerPage } from "./PartnerPage";
import { QuickPage } from "./QuickPage";
import {
  isList,
  isSection,
  type NavEntry,
  navId,
  navOf,
  type SectionName,
  SECTIONS,
} from "./sections";
import { SettingsPage } from "./SettingsPage";
import { TimePage } from "./TimePage";
import { useAsks } from "./use-asks";
import { useFilter } from "./use-place";
import "../../styles/dev-menu.css";

/** The key that opened the menu, or ended a search, is still down this long. */
const SETTLES_MS = 200;
const PAGES = { quick: QuickPage, time: TimePage, partner: PartnerPage, settings: SettingsPage };

function Page({ section, ...page }: PageProps & { section: SectionName }) {
  if (isList(section)) return <GridPage key={section} list={section} {...page} />;
  const Shown = PAGES[section];
  return <Shown {...page} />;
}

/** The rows, with the one that has the focus at once and not at the next drawing. */
function useFollowed(rows: Rows) {
  const at = useRef("");
  const row: Rows["row"] = (id) => {
    const focus = rows.row(id);
    return {
      ...focus,
      onFocus: () => {
        at.current = id;
        focus.onFocus();
      },
    };
  };
  return { rows: { ...rows, row }, at };
}

function close(): void {
  send("dev_menu_close", true);
}

function saveNow(): void {
  close();
  send("quick_save");
}

/** The hidden menu of who makes the game; at the title only its settings make sense. */
export function DevMenu() {
  const atTitle = useSetting("dev_menu.game") === false;
  const [kept, setSection] = useKept<SectionName>("section", "quick");
  const section = atTitle ? "settings" : kept;
  const asks = useAsks();
  const { typing } = useFilter();
  const settled = useRef(Date.now());
  if (typing) settled.current = Date.now();

  const entry = useRef(() => "");
  const remembered = useRef<Partial<Record<SectionName, string>>>({});
  const { rows, at } = useFollowed(useRows(navId(section), !typing));
  const nav = SECTIONS.map(({ id }) => id as string).filter((id) => !atTitle || id === "settings");
  const ways = [...nav, ...(atTitle ? [] : ["save"]), "close"];

  const enter = () => {
    const last = isList(section) ? undefined : remembered.current[section];
    rows.focus(last ?? entry.current());
  };
  const show = (name: string) => {
    if (isSection(name)) setSection(name);
    rows.focus(navId(name));
  };
  const choose = (id: NavEntry["id"]) => {
    if (id === "save") saveNow();
    else if (id === "close") close();
    else setSection(id);
  };
  const next = (list: readonly string[], from: string, by: number) =>
    list[(list.indexOf(from) + by + list.length) % list.length]!;

  const navStep = (step: string, from: string) => {
    if (step === "up" || step === "down") show(next(ways, from, step === "up" ? -1 : 1));
    else if (step === "left") rows.focus(navId(from));
    else if (step === "right" || (step === "confirm" && isSection(from))) enter();
  };

  useStepFrom(rows, (step, from) => {
    if (typing) {
      if (step === "cancel") send("dev_menu_filter", "erase");
      else if (step === "up" || step === "down") send("dev_menu_filter", "close");
      return;
    }
    const inNav = navOf(from);
    if (inNav === "" && from !== "") remembered.current[section] = from;
    if (step === "tab_previous" || step === "tab_next") {
      if (atTitle) return;
      show(next(nav, section, step === "tab_previous" ? -1 : 1));
      cue("move");
    } else if (step === "cancel" || step === "menu") {
      if (Date.now() - settled.current < SETTLES_MS) return;
      if (inNav !== "" || step === "menu") close();
      else rows.focus(navId(section));
    } else if (inNav !== "") navStep(step, inNav);
    else if (navOf(at.current) !== "") rows.focus(navId(section));
  });

  return (
    <Scrim look="dev-scrim">
      <div className="dev-window">
        <DevHead atTitle={atTitle} />
        <DevNav section={section} atTitle={atTitle} rows={rows} onChoose={choose} />
        <Page section={section} rows={rows} asks={asks} entry={entry} />
        <DevFoot said={asks.said} atTitle={atTitle} />
      </div>
    </Scrim>
  );
}
