export const TURN = 2 * Math.PI;

/** What is left of a division, from 0 up for numbers below 0 as well. */
export const wrap = (value: number, by: number): number => ((value % by) + by) % by;

export function smooth(from: number, to: number, value: number): number {
  const share = Math.max(0, Math.min(1, (value - from) / (to - from)));
  return share * share * (3 - 2 * share);
}

/** Rises in `1 / up` seconds and dies away. */
export const fades = (age: number, up: number, lasts: number): number =>
  Math.min(1, age * up) * Math.exp(-age / lasts);

/** A push that shakes a thing and dies away. */
export const shake = (age: number, speed: number, lasts: number): number =>
  Math.exp(-age / lasts) * Math.sin(speed * age);

/** Everything starts where the table's picture has it. */
export const begun = (now: number): number => Math.min(1, now * 2);
