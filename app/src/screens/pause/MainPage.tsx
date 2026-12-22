import { closeScreen, openScreen, send, useSetting } from "../../contract/game";
import { useQuery } from "../../contract/query";
import { useText } from "../../contract/text";
import { Entry } from "../../parts/Entry";
import { Prompt, Prompts } from "../../parts/Prompt";
import { useRows } from "../../parts/use-rows";
import { Vitals } from "./Vitals";

const FISHING_READY = 2;

type OpenPage = (page: "minimap" | "options") => void;

interface PageEntry {
  id: string;
  text: string;
  choose: () => void;
  disabled?: boolean;
  hidden?: boolean;
}

function useEntries(onOpen: OpenPage): PageEntry[][] {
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
      // The player's page is not built yet.
      { id: "open-player", text: "pause_menu.player", choose: () => {}, disabled: true },
      {
        id: "praise",
        text: "pause_menu.praise",
        choose: () => send("praise"),
        disabled: !canPraise,
      },
      { id: "scold", text: "pause_menu.scold", choose: () => send("scold"), disabled: !canPraise },
      { id: "sleep", text: "pause_menu.sleep", choose: () => send("sleep"), disabled: !canSleep },
      {
        id: "fish",
        text: "pause_menu.fish",
        choose: () => send("fish"),
        disabled: fishing !== FISHING_READY,
        hidden: fishing === 0,
      },
      {
        id: "open-carer",
        text: "pause_menu.carer",
        choose: () => openScreen("care_achievements"),
        hidden: !carer,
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
    <div className="date-line">
      <DatePart part="year" value={clock?.year ?? 0} />
      <DatePart part="day" value={clock?.day ?? 0} />
      {seasonText !== "" && <span>{seasonText}</span>}
    </div>
  );
}

interface MainPageProps {
  active: boolean;
  first: string;
  onOpen: OpenPage;
}

export function MainPage({ active, first, onOpen }: MainPageProps) {
  const groups = useEntries(onOpen);
  const ids = groups.flat().filter((entry) => !entry.disabled);
  const rows = useRows(
    ids.map((entry) => entry.id),
    active,
    first,
  );
  return (
    <div className="panel pause_menu">
      <span className="title tight">{useText("pause_menu.title.main")}</span>
      <DateLine />
      <div className="rule" />
      {groups.map((group) => (
        <div className="group" key={group[0]?.id}>
          {group.map((entry) => (
            <Entry
              key={entry.id}
              id={entry.id}
              text={entry.text}
              look="short"
              disabled={entry.disabled}
              focus={rows.row(entry.id)}
              onChoose={entry.choose}
            />
          ))}
        </div>
      ))}
      <Vitals />
      <Prompts>
        <Prompt action="confirm" text="common.accept" />
        <Prompt action="cancel" text="common.back" />
      </Prompts>
    </div>
  );
}
