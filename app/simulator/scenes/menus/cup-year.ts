import type { Changes } from "../read";

const DAYS = 30;
const DAY = 9;

/** The cups of the year, by their number in the game: how they stand and the days they are held. */
const CUPS: readonly (readonly [number: number, state: string, days: readonly number[]])[] = [
  [0, "won", [2, 6, 10, 14, 18, 22, 26, 30]],
  [1, "open", [3, 9, 15, 21, 27]],
  [2, "open", [4, 12, 20, 28]],
  [3, "closed", [9, 19, 29]],
  [4, "closed", [30]],
  [6, "won", [5, 20]],
  [7, "open", [9, 24]],
  [8, "open", [13]],
  [9, "closed", [16]],
  [11, "unknown", [23]],
];

const twoDigits = (value: number): string => `${value}`.padStart(2, "0");

const cupSettings = CUPS.flatMap(([number, state], row) =>
  Object.entries({
    state,
    name: `main.tournament_names.00${twoDigits(number)}`,
    index: number,
    grade: "",
    banner: "",
    admits: number !== 7,
    rivals: 3,
    rivals_needed: state === "closed" ? 8 : 0,
    recruits: 12,
    recruits_needed: state === "closed" ? 20 : 0,
    grade_a_needed: number === 4,
    grade_a_won: false,
  }).map(([field, value]) => [`calendar.cup.${row}.${field}`, value] as const),
);

const daySettings = Array.from({ length: DAYS }, (_, at) => {
  const rows = CUPS.flatMap(([, , days], row) => (days.includes(at + 1) ? [row] : []));
  return [`calendar.day.${at + 1}.cups`, rows.join(",")] as const;
});

/** A year of cups, written by hand: the game that the scenes were recorded with had no calendar. */
export const CUP_YEAR: Changes = {
  setting: {
    "calendar.revision": 1,
    "calendar.arena_open": true,
    "calendar.partner": "species.digimon_names.agum",
    "calendar.days": DAYS,
    "calendar.cups": CUPS.length,
    "calendar.sign_up_until": 20 * 60,
    "calendar.enter_until": 21 * 60,
    "hud.clock.day": DAY,
    ...Object.fromEntries([...cupSettings, ...daySettings]),
  },
};
