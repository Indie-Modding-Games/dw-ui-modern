import { closeScreen, openScreen, send, useSetting } from "../../contract/game";
import { useQuery } from "../../contract/query";
import { useText } from "../../contract/text";
import { Entry } from "../../parts/Entry";
import { AcceptPrompts } from "../../parts/Prompt";
import { useRows } from "../../parts/use-rows";
import type { PageProps } from "./pages";
import { Vitals } from "./Vitals";

const FISHING_READY = 2;
/** More entries than these get lower rows, so the page stays inside a window 720 lines high. */
const ENTRIES = 13;

interface PageEntry {
  id: string;
  text: string;
  choose: () => void;
  disabled?: boolean;
  hidden?: boolean;
}

function useEntries(onOpen: PageProps["onOpen"]): PageEntry[][] {
  const canSleep = useSetting("pause_menu.sleep_enabled") === true;
  const canPraise = useSetting("pause_menu.praise_enabled") !== false;
  const fishing = useSetting("pause_menu.fishing") ?? 0;
  const carer = useQuery("carer.state")?.kit === true;
  const groups: PageEntry[][] = [
    [
      {
        id: "continue",
        text: "pause_menu.continue",
        choose: () => closeScreen("pause_menu"),
      },
      { id: "open-minimap", text: "pause_menu.minimap", choose: () => onOpen("minimap") },
      { id: "open-options", text: "pause_menu.options", choose: () => onOpen("options") },
    ],
    [
      {
        id: "open-items",
        text: "pause_menu.items",
        choose: () => send("open_partner_menu", "items"),
      },
      {
        id: "open-partner",
        text: "pause_menu.partner",
        choose: () => send("open_partner_menu", "status"),
      },
      { id: "open-player", text: "pause_menu.player", choose: () => onOpen("player") },
      {
        id: "praise",
        text: "pause_menu.praise",
        choose: () => send("praise"),
        disabled: !canPraise,
      },
      { id: "scold", text: "pause_menu.scold", choose: () => send("scold"), disabled: !canPraise },
      { id: "sleep", text: "pause_menu.sleep", choose: () => send("sleep"), disabled: !canSleep },
      {
        id: "open-carer",
        text: "pause_menu.carer",
        choose: () => openScreen("care_achievements"),
        hidden: !carer,
      },
      { id: "open-calendar", text: "calendar.title", choose: () => openScreen("calendar") },
      {
        id: "fish",
        text: "pause_menu.fish",
        choose: () => send("fish"),
        disabled: fishing !== FISHING_READY,
        hidden: fishing === 0,
      },
    ],
    [
      { id: "quick-save", text: "pause_menu.quick_save", choose: () => send("quick_save") },
      { id: "to-title", text: "pause_menu.to_title", choose: () => send("to_title") },
      { id: "quit", text: "pause_menu.quit", choose: () => send("quit") },
    ],
  ];
  return groups.map((group) => group.filter((entry) => !entry.hidden));
}

function DatePart({ part, value }: { part: "year" | "day"; value: number }) {
  const label = useText(`pause_menu.${part}_label`);
  const unit = useText(`pause_menu.${part}_unit`);
  return (
    <div className="date-part">
      {label !== "" && <span>{label}</span>}
      <span className="date-number">{value}</span>
      {unit !== "" && <span>{unit}</span>}
    </div>
  );
}

function DateLine() {
  const clock = useQuery("clock.now");
  const season = useSetting("season") ?? "";
  const seasonText = useText(season === "" ? "" : `pause_menu.season.${season}`);
  return (
    <div className="date-line ruled">
      <DatePart part="year" value={clock?.year ?? 0} />
      <DatePart part="day" value={clock?.day ?? 0} />
      {seasonText !== "" && <span>{seasonText}</span>}
    </div>
  );
}

export function MainPage({ left, onOpen }: PageProps) {
  const groups = useEntries(onOpen);
  const rows = useRows(left ? `open-${left}` : "continue");
  const many = groups.flat().length > ENTRIES;
  return (
    <div className="panel pause_menu" data-focus-wrap="vertical">
      <span className="title tight">{useText("pause_menu.title.main")}</span>
      <DateLine />
      {groups.map((group) => (
        <div className="group" key={group[0]?.id}>
          {group.map((entry) => (
            <Entry
              key={entry.id}
              id={entry.id}
              text={entry.text}
              look={many ? "shorter" : "short"}
              disabled={entry.disabled}
              focus={rows.row(entry.id)}
              onChoose={entry.choose}
            />
          ))}
        </div>
      ))}
      <Vitals />
      <AcceptPrompts />
    </div>
  );
}
