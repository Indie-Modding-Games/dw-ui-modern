import * as ease from "../../../parts/motion/ease";
import { table } from "./table";

export type Effect = "light" | "burst" | "ring" | "dust";

export const EFFECTS = 8;
export const effectId = (at: number): string => `effect-${at}`;

interface EffectLook {
  seconds: number;
  small: number;
  large: number;
  /** The share of its time it takes to appear. */
  rise?: number;
  strength?: number;
  angle?: number;
  spin?: number;
}

let next = 0;

/** One picture that grows as it appears and fades, where something happens. */
export function flash(kind: Effect, at: number, x: number, y: number, look: EffectLook): void {
  const { seconds, small, large, rise = 0.25, strength = 1, angle = 0, spin = 0 } = look;
  const id = effectId(next);
  next = (next + 1) % EFFECTS;
  const from = { x, y, scale: small, opacity: 0, angle };
  const peak = small + (large - small) * ease.out(rise);
  const done = () => table.held.set(id, undefined);
  table.poses.walk(id, { at, from, done }, [
    { seconds: seconds * rise, ease: ease.out, scale: peak, opacity: strength },
    {
      seconds: seconds * (1 - rise),
      ease: ease.out,
      scale: large,
      opacity: 0,
      angle: angle + spin,
    },
  ]);
  table.held.set(id, kind);
}
