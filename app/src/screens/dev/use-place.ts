import { useEffect, useRef } from "react";
import { send, useSetting } from "../../contract/game";
import { useKept } from "./kept";
import { type ListName, LISTS } from "./lists";

/** Where a list was left: its group, its first row in sight and the entry chosen last. */
export interface Spot {
  group: number;
  top: number;
  at: number;
}

const START: Spot = { group: 0, top: 0, at: 0 };

export const useFilter = () => ({
  filter: useSetting("dev_menu.filter") ?? "",
  typing: useSetting("dev_menu.filtering") === true,
});

export function useSpot(list: ListName): [Spot, (spot: Spot) => void] {
  const [spot, setSpot] = useKept<Spot>(`spot.${list}`, START);
  const { filter } = useFilter();
  const written = useRef(filter);
  useEffect(() => {
    // What was written for another list is not for this one.
    if (filter !== "") send("dev_menu_filter", "clear");
  }, []);
  useEffect(() => {
    if (written.current === filter) return;
    written.current = filter;
    setSpot({ ...START, group: spot.group });
  }, [filter]);
  return [spot, setSpot];
}

export interface Place {
  top: number;
  /** How many rows are out of sight. */
  most: number;
  look: (cell: number) => void;
  /** Moves the rows in sight, and says whether there was one to move to. */
  turn: (by: number) => boolean;
  /** The cell of the entry chosen last, brought in sight. */
  find: () => number;
}

export function placeOf(
  list: ListName,
  entries: number,
  spot: Spot,
  setSpot: (spot: Spot) => void,
): Place {
  const { columns, rows } = LISTS[list];
  const most = Math.max(0, Math.ceil(entries / columns) - rows);
  const top = Math.min(spot.top, most);
  return {
    top,
    most,
    look: (cell) => setSpot({ ...spot, top, at: top * columns + cell }),
    turn: (by) => {
      const next = Math.max(0, Math.min(most, top + by));
      if (next !== top) setSpot({ ...spot, top: next });
      return next !== top;
    },
    find: () => {
      const at = Math.max(0, Math.min(spot.at, entries - 1));
      const row = Math.floor(at / columns);
      const seen = row >= top && row < top + rows;
      const first = seen ? top : Math.min(row, most);
      if (!seen) setSpot({ ...spot, top: first });
      return at - first * columns;
    },
  };
}
