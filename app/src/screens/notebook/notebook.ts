import { useMemo } from "react";
import { useSetting } from "../../contract/game";
import { usePlaces } from "../../contract/places";
import { useText, useTexts } from "../../contract/text";

/** What is known of an entry: nothing, a rumour in pencil, where in ink, what to do in colour, or finished. */
export const LEVEL = { nothing: 0, rumour: 1, place: 2, task: 3, done: 4 } as const;
export const NOTES = 3;

export interface Entry {
  level: number;
  /** The level the player last saw here. */
  seen: number;
  /** The keys of its texts, "" for what is not known. */
  name: string;
  place: string;
  notes: readonly string[];
  /** The common name of its drawings. */
  drawing: string;
  /** Its place on the map's picture, from 0 to 1. */
  x: number;
  y: number;
}

interface Tally {
  label: string;
  count: number;
  goal: number;
}

/** A tally of one: it holds or not. */
export interface Condition {
  label: string;
  holds: boolean;
}

/** The goal the notebook is open at. */
export interface Goal {
  number: number;
  title: string;
  stamp: string;
  picture: string;
  done: number;
  /** Reached, which can take more than its entries. */
  finished: boolean;
  counts: readonly Tally[];
  conditions: readonly Condition[];
  entries: readonly Entry[];
}

const upTo = (count: number): number[] => Array.from({ length: count }, (_, at) => at + 1);

function useTallies(): readonly Tally[] {
  const count = useSetting("notebook.tallies") ?? 0;
  const labels = usePlaces("notebook.tally.<n>.label");
  const counts = usePlaces("notebook.tally.<n>.count");
  const goals = usePlaces("notebook.tally.<n>.goal");
  return useMemo(
    () =>
      upTo(count).map((at) => ({
        label: labels.text(`${at}`),
        count: counts.number(`${at}`),
        goal: goals.number(`${at}`),
      })),
    [count, labels, counts, goals],
  );
}

function useEntries(): readonly Entry[] {
  const count = useSetting("notebook.entries") ?? 0;
  const levels = usePlaces("notebook.entry.<n>.level");
  const seen = usePlaces("notebook.entry.<n>.seen");
  const names = usePlaces("notebook.entry.<n>.name");
  const places = usePlaces("notebook.entry.<n>.place");
  const notes = usePlaces("notebook.entry.<n>.note.<n>");
  const drawings = usePlaces("notebook.entry.<n>.drawing");
  const x = usePlaces("notebook.entry.<n>.x");
  const y = usePlaces("notebook.entry.<n>.y");
  return useMemo(
    () =>
      upTo(count).map((number) => {
        const at = `${number}`;
        return {
          level: levels.number(at),
          seen: seen.number(at),
          name: names.text(at),
          place: places.text(at),
          notes: upTo(NOTES).map((note) => notes.text(`${at}.${note}`)),
          drawing: drawings.text(at),
          x: x.number(at),
          y: y.number(at),
        };
      }),
    [count, levels, seen, names, places, notes, drawings, x, y],
  );
}

export function useGoal(): Goal {
  const number = useSetting("notebook.goal") ?? 0;
  const title = useSetting("notebook.goal.title") ?? "";
  const stamp = useSetting("notebook.goal.stamp") ?? "";
  const picture = useSetting("notebook.goal.picture") ?? "";
  const done = useSetting("notebook.done") ?? 0;
  const finished = useSetting("notebook.goal.finished") === true;
  const tallies = useTallies();
  const entries = useEntries();
  return useMemo(
    () => ({
      number,
      title,
      stamp,
      picture,
      done,
      finished,
      counts: tallies.filter(({ goal }) => goal > 1),
      conditions: tallies
        .filter(({ goal }) => goal <= 1)
        .map(({ label, count }) => ({ label, holds: count > 0 })),
      entries,
    }),
    [number, title, stamp, picture, done, finished, tallies, entries],
  );
}

/** The key of the name to show; what is not known at all has a blank to fill in on the lists. */
export const nameOf = ({ name, level }: Entry): string =>
  name || (level > LEVEL.nothing ? "notebook.unknown_name" : "notebook.unknown");

export const placeOf = ({ place }: Entry): string => place || "notebook.unknown_place";

/** How far the goal is: in words, each part by itself, and from 0 to 1. */
export function useProgress({ entries, done, finished, counts }: Goal): {
  parts: string[];
  share: number;
} {
  const all = entries.length;
  const [reached = "", found = "", counted = "", ...labels] = useTexts([
    "notebook.finished",
    "notebook.progress",
    "notebook.count",
    ...counts.map(({ label }) => label),
  ]);
  const fill = (text: string, values: Readonly<Record<string, number>>) =>
    text.replace(/\{(\w+)\}/g, (whole, name: string) => `${values[name] ?? whole}`);
  if (finished) return { parts: [reached], share: 1 };
  const first = counts[0];
  return {
    parts: [
      fill(found, { done, all }),
      ...counts.map(({ count, goal }, at) => `${labels[at]} ${fill(counted, { count, goal })}`),
    ],
    share: first ? Math.min(1, first.count / first.goal) : done / Math.max(1, all),
  };
}

export const useTitle = (goal: Goal): string => useText(goal.title);
