import { useText } from "../../contract/text";
import { FitText } from "../../parts/FitText";
import type { Rows } from "../../parts/use-rows";
import { MapIcon } from "../map/MapIcon";
import { OnlineIcon } from "../online/OnlineIcon";
import { CLOSE, type NavEntry, navId, SAVE, type SectionName, SECTIONS } from "./sections";

const ICON = 36;
const ROOM = 186;

interface NavButtonProps {
  of: NavEntry;
  open: boolean;
  rows: Rows;
  onChoose: () => void;
}

function NavButton({ of: { id, text, icon, online }, open, rows, onChoose }: NavButtonProps) {
  return (
    <button
      className={`dev-nav-entry ${open ? "open" : ""}`}
      {...rows.row(navId(id))}
      onClick={onChoose}
    >
      <div className="dev-nav-icon">
        {online ? <OnlineIcon name={icon} size={ICON} /> : <MapIcon name={icon} />}
      </div>
      <FitText text={useText(text)} room={ROOM} size={18} />
    </button>
  );
}

interface DevNavProps {
  section: SectionName;
  atTitle: boolean;
  rows: Rows;
  onChoose: (id: NavEntry["id"]) => void;
}

/** The sections on the left and, under a line, what leaves the menu. */
export function DevNav({ section, atTitle, rows, onChoose }: DevNavProps) {
  const button = (of: NavEntry) => (
    <NavButton
      key={of.id}
      of={of}
      open={of.id === section}
      rows={rows}
      onChoose={() => onChoose(of.id)}
    />
  );
  return (
    <div className="dev-nav">
      {SECTIONS.filter(({ id }) => !atTitle || id === "settings").map(button)}
      {!atTitle && <div className="dev-nav-rule" />}
      {!atTitle && button(SAVE)}
      {button(CLOSE)}
    </div>
  );
}
