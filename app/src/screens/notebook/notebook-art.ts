import { LEVEL } from "./notebook";

/** A picture of the notebook itself. */
export const art = (name: string): string => `/ui/notebook/art/${name}.webp`;

export type Kind = "pen" | "ink" | "col" | "sil" | "head" | "pola" | "acu";
type Kinds = Readonly<Record<number, Kind>>;

const { rumour, place, task, done } = LEVEL;
/** What an entry is drawn with at each level: in the book and on a card, on the board's photos and on the map's coins. */
export const BOOK: Kinds = { [rumour]: "pen", [place]: "ink", [task]: "col", [done]: "col" };
export const BOARD: Kinds = { [rumour]: "pen", [place]: "sil", [task]: "pola", [done]: "pola" };
export const MAP: Kinds = { [rumour]: "col", [place]: "col", [task]: "head", [done]: "head" };

export type { Kinds };

export const drawingOf = (drawing: string, kind: Kind | undefined): string =>
  kind && drawing !== "" ? `${drawing}_${kind}.webp` : "";
