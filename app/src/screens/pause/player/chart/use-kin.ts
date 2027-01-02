import { useMemo } from "react";
import { type Places, usePlaces } from "../../../../contract/places";

/** What each form of the chart comes from and what it can become, by their places in its list. */
export interface Kin {
  parents: readonly (readonly number[])[];
  children: readonly (readonly number[])[];
}

/** The game may list a way at one of its ends only. */
export function kinOf(count: number, from: Places, to: Places): Kin {
  const parents = Array.from({ length: count }, () => new Set<number>());
  const children = Array.from({ length: count }, () => new Set<number>());
  const join = (parent: number, child: number) => {
    children[parent]?.add(child);
    parents[child]?.add(parent);
  };
  // The original has six ways at most, and the game lists more where its rules add them.
  const listed = (ways: Places, at: number) => {
    const others: number[] = [];
    for (let slot = 0; ways.has(`${at}.${slot}`); slot += 1) {
      others.push(ways.number(`${at}.${slot}`));
    }
    return others.filter((other) => other >= 0 && other < count);
  };
  for (let at = 0; at < count; at += 1) {
    for (const child of listed(to, at)) join(at, child);
    for (const parent of listed(from, at)) join(parent, at);
  }
  return {
    parents: parents.map((forms) => [...forms]),
    children: children.map((forms) => [...forms]),
  };
}

export function useKin(count: number): Kin {
  const from = usePlaces("player.chart.<n>.from.<n>");
  const to = usePlaces("player.chart.<n>.to.<n>");
  return useMemo(() => kinOf(count, from, to), [count, from, to]);
}
