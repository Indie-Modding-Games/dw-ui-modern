import { useMemo } from "react";
import { useSetting } from "../../contract/game";
import { usePlaces } from "../../contract/places";
import { useText, useTexts } from "../../contract/text";
import { CLOUD, STONE, TROPHY } from "./calendar-art";

/** The classes, in the order of the base cups' numbers. */
export const GRADES = ["D", "C", "B", "A", "S"] as const;
export type Grade = (typeof GRADES)[number];

/** The number of the first base cup that has an emblem in place of a class. */
const FIRST_EMBLEM = 6;
const UNKNOWN_NAME = "???";
/** The base cup that some others ask for. */
const CLASS_A = "main.tournament_names.0003";

export interface Cup {
  /** Its number in the game's list. */
  row: number;
  state: string;
  known: boolean;
  /** Known, but not open to the player yet. */
  shut: boolean;
  grade: Grade | undefined;
  /** The key of its name, "" when it is not known. */
  name: string;
  emblem: number;
  banner: string;
}

export interface Year {
  today: number;
  /** The cups of each day, from the first one. */
  days: readonly (readonly Cup[])[];
  /** Whether the city has its arena. */
  arena: boolean;
}

function emblemOf(known: boolean, shut: boolean, index: number): number {
  if (!known) return CLOUD;
  return (index >= FIRST_EMBLEM ? index - FIRST_EMBLEM : TROPHY) + (shut ? STONE : 0);
}

const rowsOf = (written: string): number[] =>
  written === "" ? [] : written.split(",").map(Number);

/** The year's cups. It is the same object until the game says that something of it changed. */
export function useYear(): Year {
  const today = useSetting("hud.clock.day") ?? 1;
  const count = Math.max(1, useSetting("calendar.days") ?? 1);
  const arena = useSetting("calendar.arena_open") === true;
  const held = usePlaces("calendar.day.<n>.cups");
  const states = usePlaces("calendar.cup.<n>.state");
  const names = usePlaces("calendar.cup.<n>.name");
  const numbers = usePlaces("calendar.cup.<n>.index");
  const banners = usePlaces("calendar.cup.<n>.banner");
  return useMemo(() => {
    const cups = new Map<number, Cup>();
    const cupOf = (row: number): Cup => {
      const at = `${row}`;
      const state = states.text(at);
      const known = state !== "unknown";
      const shut = state === "closed";
      const index = names.has(at) ? numbers.number(at) : -1;
      const cup: Cup = {
        row,
        state,
        known,
        shut,
        grade: known ? GRADES[index] : undefined,
        name: known ? names.text(at) : "",
        emblem: emblemOf(known, shut, index),
        banner: banners.text(at),
      };
      cups.set(row, cup);
      return cup;
    };
    const days = Array.from({ length: count }, (_, at) =>
      rowsOf(held.text(`${at + 1}`)).map((row) => cups.get(row) ?? cupOf(row)),
    );
    return { today, days, arena };
  }, [today, count, arena, held, states, names, numbers, banners]);
}

export const cupsOn = (year: Year, day: number): readonly Cup[] => year.days[day - 1] ?? [];

/** The day `ahead` days after this one, in a year that starts again. */
export const dayAfter = ({ days }: Year, day: number, ahead: number): number =>
  ((day - 1 + ahead + days.length) % days.length) + 1;

/** How many days are left until a day comes. */
export const daysUntil = ({ days, today }: Year, day: number): number =>
  (day - today + days.length) % days.length;

export const daysOf = ({ days }: Year, { row }: Cup): number[] =>
  days.flatMap((held, at) => (held.some((cup) => cup.row === row) ? [at + 1] : []));

/** The day's special cup when it is known, else its first one. */
export const firstCup = (held: readonly Cup[]): number =>
  Math.max(
    0,
    held.findIndex((cup) => cup.known && !cup.grade),
  );

/** The names of some cups; the original's are centred with spaces. */
export const useCupNames = (cups: readonly Cup[]): string[] => {
  const names = useTexts(cups.map(({ name }) => name));
  return cups.map(({ known }, at) => (known ? (names[at] ?? "").trim() : UNKNOWN_NAME));
};

/** How far a day is, in words. */
export function useWhen(ahead: number): string {
  const near = useText(ahead === 0 ? "collections.today" : "collections.tomorrow");
  const far = useText("calendar.in_days", { count: ahead });
  return ahead < 2 ? near : far;
}

const HOUR = 60;
const twoDigits = (value: number): string => `${value}`.padStart(2, "0");

const useHour = (minutes: number): string =>
  useText("hud.clock.time", {
    hour: twoDigits(Math.floor(minutes / HOUR)),
    minute: twoDigits(minutes % HOUR),
  });

export interface Fact {
  label: string;
  value: string;
  look: "good" | "bad" | "";
}

const doneLook = (done: boolean): Fact["look"] => (done ? "good" : "");

/** What a cup asks for before it opens. */
function useOpening({ row, known }: Cup): Fact[] {
  const at = `${row}`;
  const rivals = usePlaces("calendar.cup.<n>.rivals").number(at);
  const rivalsNeeded = usePlaces("calendar.cup.<n>.rivals_needed").number(at);
  const recruits = usePlaces("calendar.cup.<n>.recruits").number(at);
  const recruitsNeeded = usePlaces("calendar.cup.<n>.recruits_needed").number(at);
  const classNeeded = usePlaces("calendar.cup.<n>.grade_a_needed").on(at);
  const classWon = usePlaces("calendar.cup.<n>.grade_a_won").on(at);
  const [opens, how, rivalsLabel, recruitsLabel, classA, won, notWon] = useTexts([
    "calendar.opens",
    "calendar.opens_how",
    "calendar.rivals",
    "calendar.recruits",
    CLASS_A,
    "calendar.won",
    "collections.not_won",
  ]) as [string, string, string, string, string, string, string];
  const first: Fact =
    known && classNeeded
      ? { label: classA.trim(), value: classWon ? won : notWon, look: doneLook(classWon) }
      : { label: opens, value: how, look: "" };
  if (!known) return [first];
  const counted = (label: string, done: number, needed: number): Fact[] =>
    needed > 0
      ? [{ label, value: `${Math.min(done, needed)} / ${needed}`, look: doneLook(done >= needed) }]
      : [];
  return [
    first,
    ...counted(rivalsLabel, rivals, rivalsNeeded),
    ...counted(recruitsLabel, recruits, recruitsNeeded),
  ];
}

function useEntries(year: Year, day: number, won: boolean): { times: Fact[]; result: Fact } {
  const until = useHour(useSetting("calendar.sign_up_until") ?? 0);
  const latest = useHour(useSetting("calendar.enter_until") ?? 0);
  const entries = useText("calendar.entries_time", {
    from: dayAfter(year, day, -1),
    to: day,
    time: until,
  });
  const enter = useText("calendar.enter_time", { from: until, to: latest });
  const times: Fact[] = [
    { label: useText("calendar.entries"), value: entries, look: "" },
    { label: useText("calendar.enter"), value: enter, look: "" },
  ];
  const result: Fact = {
    label: useText("calendar.result"),
    value: useText(won ? "calendar.won" : "collections.not_won"),
    look: doneLook(won),
  };
  return { times, result };
}

/** What is told of a cup under its emblem. */
export function useFacts(year: Year, day: number, cup: Cup): readonly Fact[] {
  const opening = useOpening(cup);
  const { times, result } = useEntries(year, day, cup.state === "won");
  const admits = usePlaces("calendar.cup.<n>.admits").on(`${cup.row}`);
  const partner: Fact = {
    label: useText(useSetting("calendar.partner") ?? "").trim(),
    value: useText(admits ? "calendar.can" : "calendar.cannot"),
    look: admits ? "good" : "bad",
  };
  if (!cup.known) return opening;
  return cup.shut ? [...opening, partner] : [...times, partner, result];
}
