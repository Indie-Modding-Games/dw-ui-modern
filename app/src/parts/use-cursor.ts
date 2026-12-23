import { useEffect, useState } from "react";
import { cue } from "../contract/game";

const COLUMN_STEPS = new Map([
  ["left", -1],
  ["right", 1],
]);
const ROW_STEPS = new Map([
  ["up", -1],
  ["down", 1],
]);

export interface Cursor {
  at: number;
  /** The first item seen. */
  top: number;
  pick: (at: number) => void;
  /** Moves by a step's name; false when the step is not one of the cursor's. */
  move: (step: string) => boolean;
}

/** A cursor over `total` items in `columns`, of which `shown` rows are seen at a time. */
export function useCursor(total: number, shown: number, columns = 1): Cursor {
  const [place, setPlace] = useState({ at: 0, row: 0 });
  const pick = (at: number) => {
    const row = Math.floor(at / columns);
    setPlace((last) => ({ at, row: Math.max(row - shown + 1, Math.min(last.row, row)) }));
  };
  useEffect(() => {
    if (total > 0 && place.at >= total) pick(total - 1);
  }, [total]);

  const move = (step: string) => {
    const across = columns > 1 ? COLUMN_STEPS.get(step) : undefined;
    const down = ROW_STEPS.get(step);
    if (across === undefined && down === undefined) return false;
    const to = place.at + (across ?? down! * columns);
    const leavesRow =
      across !== undefined && Math.floor(to / columns) !== Math.floor(place.at / columns);
    if (to >= 0 && to < total && !leavesRow) {
      pick(to);
      cue("move");
    }
    return true;
  };
  return { at: Math.min(place.at, Math.max(total - 1, 0)), top: place.row * columns, pick, move };
}
