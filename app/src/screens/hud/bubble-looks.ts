import type { Extent } from "./over-field";

export const MOST_NEEDS = 5;

export interface Slot {
  left: number;
  top: number;
  width: number;
  height: number;
  small: boolean;
}

/** Where the parts of a bubble go, the most urgent need in the first slot. */
export interface BubbleLayout extends Extent {
  slots: Slot[];
  /** The box that holds the needs, or in the balloon the pill beside it. */
  frame: { width: number; height: number };
  pill: number;
  /** Where the tail starts, or null for the dots of a thought. */
  tail: number | null;
}

type LayoutOf = (count: number) => BubbleLayout;

const slotsOf = (count: number, slot: (at: number) => Slot): Slot[] =>
  Array.from({ length: count }, (_, at) => slot(at));

const tidyPill: LayoutOf = (count) => {
  const width = count > 1 ? 14 + 62 * count : 64;
  const edge = count > 1 ? 10 : 4;
  return {
    width,
    height: 74,
    low: 0,
    high: width,
    frame: { width, height: 64 },
    pill: 0,
    tail: 53,
    slots: slotsOf(count, (at) => ({
      left: edge + 62 * at,
      top: 6,
      width: 56,
      height: 52,
      small: false,
    })),
  };
};

const balloonChips: LayoutOf = (count) => {
  const pill = count > 1 ? 16 + 36 * (count - 1) : 0;
  return {
    width: 72,
    height: 80,
    low: 0,
    high: count > 1 ? 64 + pill : 72,
    frame: { width: 72, height: 72 },
    pill,
    tail: 61,
    slots: slotsOf(count, (at) =>
      at === 0
        ? { left: 12, top: 12, width: 48, height: 48, small: false }
        : { left: 40 + 36 * at, top: 20, width: 32, height: 32, small: true },
    ),
  };
};

const THOUGHTS: readonly (readonly [left: number, top: number])[] = [
  [0, 0],
  [-52, 18],
  [68, 24],
  [-20, -36],
  [42, -32],
];

const thoughtCloud: LayoutOf = (count) => ({
  width: 68,
  height: 100,
  low: count > 1 ? -52 : 0,
  high: count > 2 ? 116 : 68,
  frame: { width: 0, height: 0 },
  pill: 0,
  tail: null,
  slots: THOUGHTS.slice(0, count).map(([left, top], at) => {
    const size = at === 0 ? 68 : 48;
    return { left, top, width: size, height: size, small: at > 0 };
  }),
});

/** The styles of the option; the design has no bubble of its own for "classic". */
export const BUBBLE_LOOKS: Readonly<Record<string, LayoutOf>> = {
  tidy_pill: tidyPill,
  balloon_chips: balloonChips,
  thought_cloud: thoughtCloud,
};
