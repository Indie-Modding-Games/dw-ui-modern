import { type RefObject, useEffect, useRef } from "react";
import { useStep } from "../contract/game";
import type { Rows } from "./use-rows";

/** Where a step leads from an entry, for the entries whose neighbour is not the nearest one. */
export type Ring = Readonly<Record<string, Readonly<Record<string, string>>>>;

/** The entry that had the focus before a step moved it to the nearest one; it follows a frame later. */
function useLeftEntry(focused: string): RefObject<string> {
  const left = useRef(focused);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      left.current = focused;
    });
    return () => cancelAnimationFrame(frame);
  }, [focused]);
  return left;
}

/** Leads the focus along a ring of entries. */
export function useRing({ focused, focus }: Rows, ring: Ring): void {
  const left = useLeftEntry(focused);
  useStep((step) => {
    const next = ring[step]?.[left.current];
    if (next) focus(next);
  });
}

/** Left and right change the value of an entry, which keeps the focus. */
export function useSides(
  { focused, focus }: Rows,
  entry: string,
  turn: (by: number) => void,
): void {
  const left = useLeftEntry(focused);
  useStep((step) => {
    if (left.current !== entry || (step !== "left" && step !== "right")) return;
    focus(entry);
    turn(step === "left" ? -1 : 1);
  });
}
