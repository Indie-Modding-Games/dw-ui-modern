import type { Answer } from "../../contract/names";

export type State = NonNullable<Answer<"online.state">>;

/** What is beside the list, from top to bottom. */
export const SIDE_ITEMS = ["filter", "code", "enter", "create", "quick"] as const;
export type SideItem = (typeof SIDE_ITEMS)[number];

const MAX_CELLS = 6;
const PAD_LETTERS = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export const lettersOf = (state: State) => Math.min(MAX_CELLS, state.code_length);
export const padLetterAt = (at: number) => PAD_LETTERS[at] ?? "";
export const padTurn = (at: number, by: number) =>
  (at + by + PAD_LETTERS.length) % PAD_LETTERS.length;
