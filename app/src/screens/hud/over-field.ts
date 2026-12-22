import { useHostState } from "@adoriona/orion-react";
import { useEffect, useState } from "react";

const MARGIN = 6;

/** What a mark over the field takes of the window: its box, and how far its parts reach past it. */
export interface Extent {
  width: number;
  height: number;
  low?: number;
  high?: number;
}

/**
 * The style that hangs a box by the middle of its bottom edge from a point in percent of the
 * window, on a whole pixel. One with a reach stays inside the window's sides.
 */
export function useHang(x: number, y: number, { width, height, low, high }: Extent) {
  const look = useHostState("host.look");
  if (!look) return {};
  let left = (x / 100) * look.width - width / 2;
  if (low !== undefined && high !== undefined && high - low <= look.width - 2 * MARGIN) {
    left = Math.max(MARGIN - low, Math.min(left, look.width - MARGIN - high));
  }
  const top = (y / 100) * look.height - height;
  const snap = (value: number) => Math.round(value * look.unit) / look.unit;
  return { width, height, transform: `translate(${snap(left)}px, ${snap(top)}px)` };
}

/** Turns over every `milliseconds`, for what bobs. */
export function useBeat(milliseconds: number): boolean {
  const [up, setUp] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setUp(!up), milliseconds);
    return () => clearTimeout(timer);
  }, [up, milliseconds]);
  return up;
}
