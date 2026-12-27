import { useEffect } from "react";

const SECOND = 1000;
/** The most a drawn frame counts: a slow one would eat what was not seen yet. */
const LONGEST_FRAME = 100;

const always = () => true;

/**
 * Calls `then` once this has been on screen for `seconds`; null waits. A new `what` starts over, and
 * the frames that `counts` refuses are left out.
 */
export function useSeenFor(
  what: string,
  seconds: number | null,
  then: () => void,
  counts: () => boolean = always,
): void {
  useEffect(() => {
    if (seconds === null) return undefined;
    let left = seconds * SECOND;
    let last: number | null = null;
    const frame = (now: number): void => {
      if (last !== null && counts()) left -= Math.min(now - last, LONGEST_FRAME);
      last = now;
      if (left <= 0) then();
      else next = requestAnimationFrame(frame);
    };
    let next = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(next);
  }, [what, seconds]);
}
