import type { Changes } from "../read";

const DAYS = 30;
const TODAY = 9;
const HOUR = 60;

type State = "won" | "open" | "closed" | "unknown";

/** The cups by their number in the game, on the days that it holds them, and how they stand for a player half way. */
const CUPS: readonly (readonly [state: State, days: readonly number[]])[] = [
  [
    "won",
    [1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 13, 14, 15, 16, 17, 19, 20, 21, 22, 23, 25, 26, 27, 28, 29],
  ],
  ["won", [1, 2, 3, 4, 6, 7, 8, 9, 11, 12, 13, 14, 16, 17, 18, 19, 21, 22, 23, 24, 26, 27, 28, 29]],
  ["open", [1, 2, 4, 5, 7, 8, 10, 11, 13, 14, 16, 17, 19, 20, 22, 23, 25, 26, 28, 29]],
  ["open", [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 29]],
  ["closed", [7, 14, 21, 28]],
  ["unknown", []],
  ["won", [3, 17]],
  ["open", [5, 19]],
  ["open", [7, 22]],
  ["closed", [9, 24]],
  ["unknown", [12, 27]],
  ["won", [2, 16]],
  ["open", [4, 18]],
  ["open", [6, 21]],
  ["closed", [11, 26]],
  ["open", [8, 23]],
  ["closed", [13, 28]],
  ["unknown", [14, 29]],
  ["open", [1]],
  ["open", [10]],
  ["closed", [20]],
  ["unknown", [25]],
  ["closed", []],
];
/** The class that asks for the one before it to be won. */
const CLASS_S = 4;
const VERSIONS = { first: 6, last: 10 };
/** The cup of its version that the partner may enter. */
const OWN_VERSION = 6;
/** The one that it is entered in, tomorrow. */
const SIGNED = 19;

const twoDigits = (value: number): string => `${value}`.padStart(2, "0");
const admits = (cup: number): boolean =>
  cup < VERSIONS.first || cup > VERSIONS.last || cup === OWN_VERSION;

const cupSettings = CUPS.flatMap(([state], cup) =>
  Object.entries({
    state,
    name: `main.tournament_names.00${twoDigits(cup)}`,
    index: cup,
    grade: "",
    banner: "",
    admits: admits(cup),
    rivals: 3,
    rivals_needed: state === "closed" ? 8 : 0,
    recruits: 12,
    recruits_needed: state === "closed" ? 20 : 0,
    grade_a_needed: cup === CLASS_S,
    grade_a_won: false,
  }).map(([field, value]) => [`calendar.cup.${cup}.${field}`, value] as const),
);

const daySettings = Array.from({ length: DAYS }, (_, at) => {
  const held = CUPS.flatMap(([, days], cup) => (days.includes(at + 1) ? [cup] : []));
  return [`calendar.day.${at + 1}.cups`, held.join(",")] as const;
});

/** The year of cups that the game has. How they stand is made up: the game of the recordings had no calendar. */
export const CUP_YEAR: Changes = {
  setting: {
    "calendar.revision": 1,
    "calendar.arena_open": true,
    "calendar.partner": "species.digimon_names.agum",
    "calendar.days": DAYS,
    "calendar.cups": CUPS.length,
    "calendar.signed": SIGNED,
    "calendar.signed_day": TODAY + 1,
    "calendar.sign_up_until": 10 * HOUR,
    "calendar.enter_until": 23 * HOUR,
    "hud.clock.day": TODAY,
    ...Object.fromEntries([...cupSettings, ...daySettings]),
  },
};
