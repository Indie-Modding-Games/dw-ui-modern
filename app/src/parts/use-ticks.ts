import { useEffect, useState } from "react";

const SECOND = 1000;

/** Counts `rate` times a second while it is `on`. */
export function useTicks(rate: number, on: boolean): number {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!on) return undefined;
    const timer = setInterval(() => setTick((last) => last + 1), SECOND / rate);
    return () => clearInterval(timer);
  }, [rate, on]);
  return tick;
}
