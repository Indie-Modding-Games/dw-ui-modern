import { send } from "../../contract/game";
import { useText } from "../../contract/text";
import { FitText } from "../../parts/FitText";
import type { Rows } from "../../parts/use-rows";
import { cellId, RESET, type Side, SIDES } from "./groups";
import { KeysCell } from "./KeysCell";

/** The widths that the texts and the keys of a row may take, in dp. */
export interface Columns {
  name: number;
  keys: number;
  reset: number;
}

interface SideCellProps {
  action: string;
  side: Side;
  controls: string;
  /** Whether the next key pressed is for it. */
  waiting: boolean;
  room: number;
  rows: Rows;
}

function SideCell({ action, side, controls, waiting, room, rows }: SideCellProps) {
  return (
    <button
      className={`control-cell ${waiting ? "waiting" : ""}`}
      {...rows.row(cellId(action, side))}
      onClick={() => send("controls_capture", `${side}/${action}`)}
    >
      <KeysCell controls={controls} room={room} />
    </button>
  );
}

interface ControlRowProps {
  action: string;
  name: string;
  controls: Readonly<Record<Side, string>>;
  changed: boolean;
  /** The side that waits for its new key, or "". */
  waiting: string;
  columns: Columns;
  /** In dp. */
  height: number;
  rows: Rows;
}

/** An action with its keys, its pad's buttons and, once changed, the way back. */
export function ControlRow({
  action,
  name,
  controls,
  changed,
  waiting,
  columns,
  height,
  rows,
}: ControlRowProps) {
  const reset = useText("touch_layout.reset");
  return (
    <div className={`control-row ${changed ? "changed" : ""}`} style={{ height }}>
      <div className="control-name">
        <FitText text={name} room={columns.name} size={18} />
      </div>
      {SIDES.map((side) => (
        <SideCell
          key={side}
          action={action}
          side={side}
          controls={controls[side]}
          waiting={waiting === side}
          room={columns.keys}
          rows={rows}
        />
      ))}
      {changed && (
        <button
          className="control-reset"
          {...rows.row(cellId(action, RESET))}
          onClick={() => send("controls_reset", action)}
        >
          <FitText text={reset} room={columns.reset} size={14} held="center" />
        </button>
      )}
    </div>
  );
}
