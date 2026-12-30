import { useEffect, useRef, useState } from "react";
import { send } from "../../contract/game";
import { type Goal, LEVEL } from "./notebook";

/** An entry of a goal as the notebook is open at it. */
export interface Shown {
  goal: Goal;
  chosen: number;
  /** The level the player last saw of the chosen entry, when it has changed since. */
  before?: number;
  /** The entries that still have something the player has not seen. */
  news: ReadonlySet<number>;
}

export interface View extends Shown {
  /** What the notebook was open at before, for the leaf that turns. */
  last?: Shown;
  /** The notebook has just been opened. */
  opens: boolean;
  back: boolean;
  /** Another number for each entry it is opened at: what moves, moves again. */
  turn: number;
}

const isNew = ({ entries }: Goal, at: number): boolean => {
  const entry = entries[at];
  return entry !== undefined && entry.seen < entry.level;
};

/** The entry with something new, else the first one still to be found. */
function firstOf(goal: Goal): number {
  const fresh = goal.entries.findIndex((_, at) => isNew(goal, at));
  if (fresh >= 0) return fresh;
  return Math.max(
    0,
    goal.entries.findIndex(({ level }) => level < LEVEL.done),
  );
}

function openAt(goal: Goal): Pick<Shown, "chosen" | "before" | "news"> {
  const chosen = firstOf(goal);
  return {
    chosen,
    before: isNew(goal, chosen) ? goal.entries[chosen]?.seen : undefined,
    news: new Set(goal.entries.map((_, at) => at).filter((at) => at !== chosen && isNew(goal, at))),
  };
}

type Held = Omit<View, "goal"> & { number: number; levels: readonly number[] };

/** Where the notebook is open. It tells the game which changes the player has seen once they are on screen. */
export function useView(goal: Goal): [View, (at: number) => void] {
  const [held, setHeld] = useState<Held>(() => ({
    ...openAt(goal),
    number: goal.number,
    levels: goal.entries.map(({ seen }) => seen),
    opens: true,
    back: false,
    turn: 0,
  }));
  const shown = useRef<Shown>(undefined);
  let now = held;
  if (held.number !== goal.number && goal.entries.length > 0) {
    now = {
      ...openAt(goal),
      number: goal.number,
      levels: goal.entries.map(({ seen }) => seen),
      last: shown.current,
      opens: held.number === 0,
      back: goal.number < held.number,
      turn: held.turn + 1,
    };
    setHeld(now);
  }
  useEffect(() => {
    if (goal.number > 0) send("notebook_action", "seen");
  }, [goal.number]);
  const view: View = { ...now, goal };
  useEffect(() => {
    shown.current = view;
  });

  const pick = (at: number) => {
    if (at === now.chosen || !goal.entries[at]) return;
    const news = new Set(now.news);
    const before = news.delete(at) ? now.levels[at] : undefined;
    setHeld({
      ...now,
      chosen: at,
      before,
      news,
      last: view,
      opens: false,
      back: at < now.chosen,
      turn: now.turn + 1,
    });
  };
  return [view, pick];
}
