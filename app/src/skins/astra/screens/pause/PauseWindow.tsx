import type { PageEntry } from "../../../../contract/screens/pause_menu/entries";
import { firstEntry, useEntries } from "../../../../contract/screens/pause_menu/entries";
import { useText } from "../../../../contract/text";
import { FitText } from "../../../../parts/FitText";
import { Prompt } from "../../../../parts/Prompt";
import { type RowFocus, useRows } from "../../../../parts/use-rows";
import type { PageProps } from "../../../../screens/pause/pages";
import { DateHead } from "./DateHead";
import { PartnerState } from "./PartnerState";
import "./pause.css";

/** Inside the edges of the window, in dp, as in pause.css. */
const WIDTH = 676;
const GAP = 8;
const ICON_AND_EDGES = 84;
const LETTERS = 25;

const roomOf = (among: number): number => (WIDTH - GAP * (among - 1)) / among;

/** The windows to open over the partner, with how it is beside what can be done to it. */
export function PauseWindow({ left, onOpen, onBack }: PageProps) {
  const entries = useEntries(() => onOpen("player"));
  const rows = useRows(left === "player" ? left : firstEntry());
  const windows = entries.filter(({ acts }) => !acts);
  const actions = entries.filter(({ acts }) => acts);
  const chosen = entries.find(({ id }) => id === rows.focused) ?? entries[0]!;
  return (
    <div className="astra-pause" data-focus-wrap="both">
      <DateHead />
      <div className="astra-pause-box">
        <div className="astra-pause-row">
          {windows.map((entry) => (
            <Entry
              key={entry.id}
              entry={entry}
              look="window"
              room={roomOf(windows.length) - 12}
              focus={rows.row(entry.id)}
            />
          ))}
        </div>
        <PartnerState />
        <div className="astra-pause-row">
          {actions.map((entry) => (
            <Entry
              key={entry.id}
              entry={entry}
              look="action"
              room={roomOf(actions.length) - ICON_AND_EDGES}
              focus={rows.row(entry.id)}
            />
          ))}
        </div>
        <Help key={chosen.id} entry={chosen} />
      </div>
      <div className="astra-pause-foot">
        <button className="astra-pause-key" tabIndex={-1} onClick={() => onOpen("options")}>
          <Prompt action="settings" text="pause_menu.title.options" />
        </button>
        <Prompt action="confirm" text="common.accept" />
        <button className="astra-pause-key" tabIndex={-1} onClick={onBack}>
          <Prompt action="cancel" text="common.back" />
        </button>
      </div>
    </div>
  );
}

/** What the entry does, or why it cannot be used now. */
function Help({ entry }: { entry: PageEntry }) {
  const help = useText(`pause_menu.help.${entry.id}${entry.disabled ? "_off" : ""}`);
  return <span className={`astra-pause-help ${entry.disabled ? "off" : ""}`}>{help}</span>;
}

interface EntryProps {
  entry: PageEntry;
  look: "window" | "action";
  room: number;
  focus: RowFocus;
}

function Entry({ entry, look, room, focus }: EntryProps) {
  // As its own window calls it.
  const name = useText(entry.id === "items" ? "partner_menu.nav.bag" : entry.text);
  return (
    <button
      className={`astra-pause-entry ${look} ${entry.disabled ? "off" : ""}`}
      {...focus}
      onClick={() => entry.disabled || entry.choose()}
    >
      <div className={`astra-pause-icon command-icon of-${entry.id}`} />
      <div className="astra-pause-name" style={{ width: room }}>
        <FitText
          text={name}
          room={room}
          size={LETTERS}
          held={look === "window" ? "center" : "left"}
        />
      </div>
    </button>
  );
}
