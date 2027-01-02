import { useRef } from "react";
import { useWheel } from "../contract/game";

/** Presses a button of the game. */
export type Press = (step: string) => void;

/** The rows seen of a list whose cursor the game moves. */
export interface ListPlace {
  cursor: number;
  top: number;
  total: number;
}

function repeat(press: Press, step: string, times: number): void {
  for (let time = 0; time < times; time += 1) press(step);
}

/** Takes a cursor of the game to a place; whether it was there already. */
export function moveTo(press: Press, from: number, to: number, back = "up", on = "down"): boolean {
  repeat(press, to < from ? back : on, Math.abs(to - from));
  return from === to;
}

/** Takes the cursor of a list to a row; whether it was there already. */
export const moveToRow = (press: Press, { cursor, top, total }: ListPlace, row: number): boolean =>
  row < total - top && moveTo(press, cursor, row);

/** The first tap on a row chooses it and the second one picks it. */
export function tapRow(press: Press, place: ListPlace, row: number): void {
  if (moveToRow(press, place, row)) press("confirm");
}

export function tapAnswer(press: Press, chosen: number, answer: number): void {
  moveTo(press, chosen, answer);
  press("confirm");
}

export function tapSide(press: Press, side: "left" | "right"): void {
  press(side);
  press("confirm");
}

/** Scrolls a list a row at a time: the cursor goes to the edge first. */
export function useListTurns(
  shown: number,
): (press: Press, place: ListPlace, down: boolean) => void {
  const last = useRef("");
  return (press, { cursor, top, total }, down) => {
    if (top + cursor === (down ? total - 1 : 0)) return;
    const more = down ? top + shown < total : top > 0;
    // A turn before the game answered finds the same place, with the cursor already at the edge.
    const turn = `${cursor}:${top}:${down}`;
    const toEdge = more && turn !== last.current;
    last.current = turn;
    repeat(press, down ? "down" : "up", toEdge ? (down ? shown - cursor : cursor + 1) : 1);
  };
}

/** The wheel over the only list of a screen, while the list is the one to move in. */
export function useListWheel(press: Press, place: ListPlace, shown: number, listening: boolean) {
  const turn = useListTurns(shown);
  useWheel((down) => {
    if (listening) turn(press, place, down);
  });
}
