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

/** A step with the entry that had the focus before it. */
export function useStepFrom(
  { focused }: Rows,
  listener: (step: string, from: string) => void,
): void {
  const left = useLeftEntry(focused);
  useStep((step) => listener(step, left.current));
}

/** Leads the focus along a ring of entries. */
export function useRing(rows: Rows, ring: Ring): void {
  useStepFrom(rows, (step, from) => {
    const next = ring[step]?.[from];
    if (next) rows.focus(next);
  });
}

/** Left and right change the value of an entry, which keeps the focus. */
export function useSides(rows: Rows, entry: string, turn: (by: number) => void): void {
  useStepFrom(rows, (step, from) => {
    if (from !== entry || (step !== "left" && step !== "right")) return;
    rows.focus(entry);
    turn(step === "left" ? -1 : 1);
  });
}
