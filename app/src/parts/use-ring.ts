import { useEffect, useRef } from "react";
import { useStep } from "../contract/game";
import type { Rows } from "./use-rows";

/** Where a step leads from an entry, for the entries whose neighbour is not the nearest one. */
export type Ring = Readonly<Record<string, Readonly<Record<string, string>>>>;

/**
 * Leads the focus along a ring of entries. By the time a step is heard the focus has already moved
 * to the nearest entry, so the one it left is remembered until the next frame.
 */
export function useRing({ focused, focus }: Rows, ring: Ring): void {
  const left = useRef(focused);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      left.current = focused;
    });
    return () => cancelAnimationFrame(frame);
  }, [focused]);
  useStep((step) => {
    const next = ring[step]?.[left.current];
    if (next) focus(next);
  });
}
