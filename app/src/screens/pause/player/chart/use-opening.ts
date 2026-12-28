import { useEffect, useState } from "react";
import type { Cell } from "./use-chart";

const DOT = 3;
const STEPS = 5;
const SECOND = 1000;
const RATE = 20;
/** Of the tree, in the game's pixels. */
const FULL = { left: 10, top: 31, right: 310, bottom: 221 };

export interface Frame {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** The box that grows from a cell to the whole tree, at a step from 0 to 4. */
function frameOf(cell: Cell, step: number): Frame {
  const between = (start: number, end: number) =>
    start + Math.trunc(((end - start) * step) / (STEPS - 1));
  const left = between(cell.x + 5, FULL.left);
  const top = between(cell.y + 8, FULL.top);
  const right = between(cell.x + 15, FULL.right);
  const bottom = between(cell.y + 18, FULL.bottom);
  return {
    left: (left - 11) * DOT,
    top: (top - 32) * DOT,
    width: (right - left + 1) * DOT,
    height: (bottom - top + 1) * DOT,
  };
}

export interface Opening {
  /** The box on its way, or null. */
  frame: Frame | null;
  start: (closing: boolean) => void;
}

/** Five steps that open the tree of a cell or close it again. */
export function useOpening(cell: Cell | undefined, onClosed: () => void): Opening {
  const [way, setWay] = useState<{ closing: boolean; step: number } | null>(null);
  const moving = way !== null;
  useEffect(() => {
    if (!moving) return undefined;
    const timer = setInterval(
      () => setWay((last) => last && { ...last, step: last.step + 1 }),
      SECOND / RATE,
    );
    return () => clearInterval(timer);
  }, [moving]);
  const done = way !== null && way.step >= STEPS;
  useEffect(() => {
    if (!done) return;
    if (way.closing) onClosed();
    setWay(null);
  }, [done]);
  const shown = way && Math.min(way.step, STEPS - 1);
  return {
    frame: cell && way ? frameOf(cell, way.closing ? STEPS - 1 - shown! : shown!) : null,
    start: (closing) => setWay({ closing, step: 0 }),
  };
}
