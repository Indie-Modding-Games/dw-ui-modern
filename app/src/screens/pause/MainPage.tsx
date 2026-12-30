import { openScreen, send, useSetting } from "../../contract/game";
import { useQuery } from "../../contract/query";
import { useText } from "../../contract/text";
import { useCapitals } from "../../parts/capitals";
import { FitText } from "../../parts/FitText";
import { useRows } from "../../parts/use-rows";
import { type PerSkin, useSkin } from "../../skins/use-skin";
import type { PageProps } from "./pages";
import { Vitals } from "./Vitals";

const FISHING_READY = 2;
const NAME: PerSkin<{ room: number; size: number }> = {
  pixel: { room: 117, size: 19 },
  astra: { room: 100, size: 26 },
};

interface PageEntry {
  id: string;
  text: string;
  choose: () => void;
  disabled?: boolean;
  hidden?: boolean;
}

function useEntries(onOpen: PageProps["onOpen"]): PageEntry[] {
  const canSleep = useSetting("pause_menu.sleep_enabled") === true;
  const canPraise = useSetting("pause_menu.praise_enabled") !== false;
  const fishing = useSetting("pause_menu.fishing") ?? 0;
  const carer = useQuery("carer.state")?.kit === true;
  const notebook = useSetting("notebook.owned") === true;
  const entries: PageEntry[] = [
    { id: "items", text: "pause_menu.items", choose: () => send("open_partner_menu", "items") },
    {
      id: "partner",
      text: "pause_menu.partner",
      choose: () => send("open_partner_menu", "status"),
    },
    { id: "player", text: "pause_menu.player", choose: () => onOpen("player") },
    {
      id: "praise",
      text: "pause_menu.praise",
      choose: () => send("praise"),
      disabled: !canPraise,
    },
    { id: "scold", text: "pause_menu.scold", choose: () => send("scold"), disabled: !canPraise },
    { id: "sleep", text: "pause_menu.sleep", choose: () => send("sleep"), disabled: !canSleep },
    {
      id: "carer",
      text: "pause_menu.carer",
      choose: () => openScreen("care_achievements"),
      hidden: !carer,
    },
    { id: "calendar", text: "calendar.title", choose: () => openScreen("calendar") },
    {
      id: "notebook",
      text: "notebook.title",
      choose: () => openScreen("notebook"),
      hidden: !notebook,
    },
    {
      id: "fish",
      text: "pause_menu.fish",
      choose: () => send("fish"),
      disabled: fishing !== FISHING_READY,
      hidden: fishing === 0,
    },
  ];
  return entries.filter((entry) => !entry.hidden);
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
  return (
    <div className="date-line">
      <DatePart part="year" value={clock?.year ?? 0} />
      <DatePart part="day" value={clock?.day ?? 0} />
    </div>
  );
}

function SeasonPlate() {
  const season = useSetting("season") ?? "";
  const text = useText(season === "" ? "" : `pause_menu.season.${season}`);
  return text === "" ? null : <span className="season-plate">{text}</span>;
}

interface TileProps {
  entry: PageEntry;
  focus: ReturnType<ReturnType<typeof useRows>["row"]>;
}

/** An entry that cannot be used now can still be looked at. */
function Tile({ entry, focus }: TileProps) {
  const name = useCapitals(useText(entry.text));
  return (
    <button
      className={`menu-command ${entry.disabled ? "off" : ""}`}
      {...focus}
      onClick={() => {
        if (!entry.disabled) entry.choose();
      }}
    >
      <div className="command-corners" />
      <div className={`command-icon of-${entry.id}`} />
      <div className="command-name">
        <FitText text={name} {...useSkin(NAME)} face="small" held="center" />
      </div>
    </button>
  );
}

export function MainPage({ left, onOpen }: PageProps) {
  const entries = useEntries(onOpen);
  const rows = useRows(left ?? "items");
  return (
    <div className="field-menu">
      <SeasonPlate />
      <div className="panel pause_menu main-page">
        <DateLine />
        <div className="date-rule" />
        <div className="menu-commands" data-focus-wrap="both">
          {entries.map((entry) => (
            <Tile key={entry.id} entry={entry} focus={rows.row(entry.id)} />
          ))}
        </div>
      </div>
      <Vitals />
    </div>
  );
}
