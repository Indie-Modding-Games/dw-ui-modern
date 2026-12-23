import { useEffect, useState } from "react";

const FRAME_MS = 50;

/** What an icon does from a frame on: how far down it stands, full size and small, in dp. */
export interface NeedStep {
  from: number;
  down: number;
  smallDown: number;
  /** The parts of the icon that show, all of them when left out. */
  parts?: readonly number[];
}

interface Motion {
  /** The frames after which it starts again. */
  period: number;
  steps: readonly NeedStep[];
}

const step = (from: number, down = 0, smallDown = 0, parts?: readonly number[]): NeedStep => ({
  from,
  down,
  smallDown,
  parts,
});

const SWAY: Motion = {
  period: 20,
  steps: [step(0), step(5, -2, -1), step(10, -3, -2), step(15, -2, -1)],
};

const MOTIONS: Readonly<Record<string, Motion>> = {
  hunger: {
    period: 19,
    steps: [
      step(0),
      step(4, -6, -4),
      step(5),
      step(9, -6, -4),
      step(10),
      step(14, -6, -4),
      step(15),
    ],
  },
  toilet: { period: 13, steps: [step(0), step(7, -2, -1), step(8, -3, -2), step(12, -2, -1)] },
  tired: {
    period: 13,
    steps: [step(0, -6, -4), step(9, -4, -3), step(10), step(11, 4, 3), step(12, 8, 5)],
  },
  sleep: {
    period: 19,
    steps: [
      step(0),
      step(8, 0, 0, [1, 2]),
      step(9, 0, 0, [2]),
      step(10, 0, 0, [0]),
      step(15, 0, 0, [0, 1]),
    ],
  },
  injured: {
    period: 20,
    steps: [step(0), step(3, -2, -1), step(10, -3, -2), step(13, -2, -1), step(19)],
  },
  sick: { period: 40, steps: [step(0), step(20, -2, -1)] },
  evolving: { period: 19, steps: [step(0, 12, 8), step(6, -2, -1), step(8, -3, -2), step(10)] },
};

const motionOf = (need: string): Motion => MOTIONS[need] ?? SWAY;

const stepAt = ({ period, steps }: Motion, frame: number): number =>
  steps.filter(({ from }) => from <= frame % period).length - 1;

/** The step of a need's icon, counted from when its bubble opened, or on the game's own frame. */
export function useNeedStep(need: string, open: boolean, gameFrame: number): NeedStep {
  const motion = motionOf(need);
  const [at, setAt] = useState(0);
  const own = gameFrame === 0;
  useEffect(() => {
    if (!open || !own) return undefined;
    const { period, steps } = motion;
    let timer = 0;
    const show = (now: number) => {
      const next = (now + 1) % steps.length;
      const end = next === 0 ? period : steps[next]!.from;
      setAt(now);
      timer = setTimeout(() => show(next), (end - steps[now]!.from) * FRAME_MS);
    };
    show(0);
    return () => clearTimeout(timer);
  }, [motion, open, own]);
  return motion.steps[own ? at : stepAt(motion, gameFrame)] ?? motion.steps[0]!;
}
