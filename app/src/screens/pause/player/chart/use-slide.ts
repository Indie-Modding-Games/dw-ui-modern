import { useEffect, useState } from "react";
import { useSetting } from "../../../../contract/game";

const SECOND = 1000;
const SECONDS = 0.2;
const STEPS = 20;
const SMOOTH_STEPS = 60;

export interface Slide {
  /** The page it stands on, or the part of the way to the next one. */
  at: number;
  /** The page it leaves. */
  from: number;
  moving: boolean;
}

/** The way from a page of the chart to another. */
export function useSlide(page: number): Slide {
  const rate = useSetting("smooth_motion") === true ? SMOOTH_STEPS : STEPS;
  const [way, setWay] = useState({ from: page, to: page, step: 0 });
  useEffect(() => {
    if (page === way.to) return undefined;
    const began = Date.now();
    setWay({ from: way.to, to: page, step: 0 });
    const timer = setInterval(() => {
      const step = Math.round(((Date.now() - began) / SECOND) * rate);
      const arrived = step >= SECONDS * rate;
      if (arrived) clearInterval(timer);
      setWay(arrived ? { from: page, to: page, step: 0 } : { from: way.to, to: page, step });
    }, SECOND / rate);
    return () => clearInterval(timer);
  }, [page]);
  const { from, to, step } = way;
  return { at: from + ((to - from) * step) / (SECONDS * rate), from, moving: from !== to };
}
