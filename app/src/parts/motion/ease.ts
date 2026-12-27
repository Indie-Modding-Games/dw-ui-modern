/** How a movement gains and loses speed: the share of its time gives the share of its way. */
export type Ease = (share: number) => number;

const SETTLE_PAST = 0.9;

export const out: Ease = (k) => 1 - (1 - k) ** 3;
export const into: Ease = (k) => k ** 3;
export const both: Ease = (k) => (k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2);
export const sway: Ease = (k) => (1 - Math.cos(Math.PI * k)) / 2;

/** A long way over the table: it sets off at once and lands slowly. */
export const glide: Ease = (k) => {
  const share = k ** 0.85;
  return share * share * (3 - 2 * share);
};

/** Goes a little past the end and comes back, like a card that is put down. */
export const settle: Ease = (k) =>
  1 + (SETTLE_PAST + 1) * (k - 1) ** 3 + SETTLE_PAST * (k - 1) ** 2;
