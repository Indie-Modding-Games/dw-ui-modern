import type { Rect } from "../../parts/Sprite";

export const SEASONS = ["spring", "summer", "autumn", "winter"] as const;
export type Season = (typeof SEASONS)[number];

/** The island's season, spring when the game has none. */
export const seasonOf = (name: string | null | undefined): Season =>
  SEASONS.find((season) => season === name) ?? "spring";

const art = (name: string): string => `/ui/calendar/art/${name}.webp`;

export const groundOf = (season: Season): string => art(season);
export const pastOf = (season: Season): string => art(`${season}_past`);
export const todayOf = (season: Season): string => art(`${season}_today`);

/** A sheet of cells of the same size. */
export interface Sheet {
  src: string;
  columns: number;
  width: number;
  height: number;
}

export const EMBLEMS: Sheet = { src: art("emblems"), columns: 10, width: 192, height: 162 };
export const SIGNS: Sheet = { src: art("signs"), columns: 10, width: 54, height: 54 };
export const LARGE: Sheet = { src: art("large"), columns: 6, width: 291, height: 255 };
/** The slabs of a season stand in the order of the days. */
export const PAST = { columns: 6, width: 249, height: 201 };
export const TODAY = { columns: 6, width: 267, height: 219 };

/** The emblems of the cups without a class, in every sheet: the packs' trophy, the cloud over what is not known, the
 * lock and, from there on, the first ones again in stone. */
export const TROPHY = 17;
export const CLOUD = 18;
export const LOCK = 19;
export const STONE = 20;
/** What a day without cups shows. */
export const NO_CUPS = TROPHY;

export const cellOf = (cell: number, { columns, width, height }: Omit<Sheet, "src">): Rect => [
  (cell % columns) * width,
  Math.floor(cell / columns) * height,
  width,
  height,
];
