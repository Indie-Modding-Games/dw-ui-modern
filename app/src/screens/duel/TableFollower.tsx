import { useLayoutEffect } from "react";
import { useBoardChanges } from "./motion/board-changes";
import { followTable, openTable } from "./motion/table-motion";

/** Moves what changed on the table. It comes after all that it moves, which is drawn by then. */
export function TableFollower() {
  const changes = useBoardChanges();
  useLayoutEffect(openTable, []);
  useLayoutEffect(followTable, [changes]);
  return null;
}
