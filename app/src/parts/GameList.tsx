import type { Places } from "../contract/places";
import { useText } from "../contract/text";
import { LIST_ROWS, type ListShape, ListWindow, rowsOf } from "./ListWindow";
import { PackIcon } from "./PackIcon";

const ICON = 48;
const SHAPE: ListShape = { look: "items", shown: LIST_ROWS, cursorTop: 48, row: 54, track: 270 };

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
  onRow?: ((row: number) => void) | undefined;
}

/** A list of items the game itself moves, with what each row is and how many there are. */
export function GameList({ columns, ...place }: GameListProps) {
  const { name, icon, iconRect, count, choosable } = columns;
  const labels = (
    <>
      <span className="list-label">{useText("list_labels.menu")}</span>
      <span className="list-label second">{useText("list_labels.count")}</span>
    </>
  );
  return (
    <ListWindow shape={SHAPE} labels={labels} {...place}>
      {rowsOf(LIST_ROWS).map((at) => (
        <ListRow
          key={at}
          name={name.text(at)}
          icon={icon.text(at)}
          iconRect={iconRect.text(at)}
          count={name.text(at) === "" ? "" : count.text(at)}
          stuck={name.text(at) !== "" && !choosable.on(at)}
        />
      ))}
    </ListWindow>
  );
}
