import { useState } from "react";
import type { Forest } from "../use-forest";

export interface Trail {
  /** The forms before the open one, in the order the player came by them. */
  past: readonly number[];
  /** Opens another: one further on, one of the past, or any other by its own way. */
  enter: (at: number) => void;
}

/** The way to the open form. Going on and back by a form with several parents keeps the one it came by. */
export function useTrail(forest: Forest, open: number, onOpen: (at: number) => void): Trail {
  const { kin, families } = forest;
  const [trail, setTrail] = useState(() => families.line(open));
  const enter = (at: number) => {
    const before = trail.indexOf(at);
    if (before >= 0) setTrail(trail.slice(0, before + 1));
    else if (kin.children[open]?.includes(at)) setTrail([...trail, at]);
    else setTrail(families.line(at));
    onOpen(at);
  };
  return { past: trail.slice(0, -1), enter };
}
