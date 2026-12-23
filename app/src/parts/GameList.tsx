import type { Places } from "../contract/places";
import { useText } from "../contract/text";
import "../styles/game-list.css";
import { PackIcon } from "./Sprite";

/** Rows of the original's lists: the game says which show and where the cursor is. */
export const LIST_ROWS = 6;
const ICON = 48;
const TRACK = 270;
const CURSOR_TOP = 48;
const ROW = 54;

interface ListRowProps {
  name: string;
  icon: string;
  iconRect: string;
  count: string;
  stuck: boolean;
}

function ListRow({ name, icon, iconRect, count, stuck }: ListRowProps) {
  return (
    <div className={`list-row ${stuck ? "stuck" : ""}`}>
      <div className="list-icon">
        {icon !== "" && <PackIcon icon={icon} rect={iconRect} size={ICON} />}
      </div>
      <span className="list-name">{useText(name)}</span>
      <span>{count}</span>
    </div>
  );
}

function Scrollbar({ top, total }: { top: number; total: number }) {
  const long = total > LIST_ROWS;
  const height = long ? (TRACK * LIST_ROWS) / total : TRACK;
  return (
    <div className="list-track">
      <div className="list-thumb" style={{ height, top: long ? (TRACK * top) / total : 0 }} />
    </div>
  );
}

export interface ListColumns {
  name: Places;
  icon: Places;
  iconRect: Places;
  count: Places;
  choosable: Places;
}

interface GameListProps {
  columns: ListColumns;
  cursor: number;
  top: number;
  total: number;
}

/** A list the game itself moves, with what each row is and how many there are. */
export function GameList({ columns, cursor, top, total }: GameListProps) {
  const { name, icon, iconRect, count, choosable } = columns;
  return (
    <div className="game-list">
      <span className="list-label">{useText("list_labels.menu")}</span>
      <span className="list-label count">{useText("list_labels.count")}</span>
      <div className="list-cursor" style={{ top: CURSOR_TOP + ROW * cursor }} />
      <div className="list-rows">
        {Array.from({ length: LIST_ROWS }, (_, row) => `${row}`).map((at) => (
          <ListRow
            key={at}
            name={name.text(at)}
            icon={icon.text(at)}
            iconRect={iconRect.text(at)}
            count={name.text(at) === "" ? "" : count.text(at)}
            stuck={name.text(at) !== "" && !choosable.on(at)}
          />
        ))}
      </div>
      <Scrollbar top={top} total={total} />
    </div>
  );
}
