import type { ReactNode } from "react";
import { RowTaps } from "./RowTaps";
import "../styles/list-window.css";

/** Where the original's lists put their rows; the box itself is of each `look`. */
export interface ListShape {
  look: string;
  /** Rows seen at once. */
  shown: number;
  cursorTop: number;
  row: number;
  track: number;
}

export const LIST_ROWS = 6;
/** The numbers of the rows of a list, as the settings place them. */
export const rowsOf = (count: number): string[] =>
  Array.from({ length: count }, (_, at) => `${at}`);

/** The place of a thing the list leaves out; the cursor still stops on it. */
export const EmptyRow = () => <div className="list-row" />;

interface ScrollbarProps {
  top: number;
  total: number;
  shape: ListShape;
}

function Scrollbar({ top, total, shape: { shown, track } }: ScrollbarProps) {
  const long = total > shown;
  const height = long ? (track * shown) / total : track;
  return (
    <div className="list-track">
      <div className="list-thumb" style={{ height, top: long ? (track * top) / total : 0 }} />
    </div>
  );
}

interface ListWindowProps extends ScrollbarProps {
  cursor: number;
  /** The names of the columns. */
  labels: ReactNode;
  /** The rows. */
  children: ReactNode;
  /** What is said in place of a list with nothing. */
  empty?: string | undefined;
  /** A row was clicked. */
  onRow?: ((row: number) => void) | undefined;
  onEnter?: () => void;
}

/** A box of the original's lists: the game itself moves the cursor and the rows. */
export function ListWindow({
  shape,
  labels,
  cursor,
  top,
  total,
  children,
  empty,
  onRow,
  onEnter,
}: ListWindowProps) {
  const nothing = empty !== undefined;
  return (
    <div className={`list-window ${shape.look}`} onPointerEnter={onEnter}>
      {labels}
      {nothing && <span className="list-empty">{empty}</span>}
      {total > 0 && !nothing && (
        <div className="list-cursor" style={{ top: shape.cursorTop + shape.row * cursor }} />
      )}
      <div className="list-rows">{children}</div>
      {onRow && <RowTaps top={shape.cursorTop} row={shape.row} shown={shape.shown} onRow={onRow} />}
      {!nothing && <Scrollbar top={top} total={total} shape={shape} />}
    </div>
  );
}
