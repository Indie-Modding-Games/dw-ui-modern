import type { Forest } from "../use-forest";

/** What a tile is to the chosen one, from the nearest to the farthest. */
export type TileLook = "at" | "hit" | "next" | "past" | "family" | "" | "out";

/** Tells how each tile looks, given the chosen form and what the search found. */
export function looksFor(
  { kin, families }: Forest,
  chosen: number,
  query: string,
  hits: readonly number[],
): (at: number) => TileLook {
  const founder = families.founder(chosen);
  const next = new Set(kin.children[chosen]);
  const past = new Set([...families.line(chosen), ...(kin.parents[chosen] ?? [])]);
  const found = new Set(hits);
  return (at) => {
    if (query !== "") {
      if (!found.has(at)) return "out";
      return at === chosen ? "at" : "hit";
    }
    if (at === chosen) return "at";
    if (next.has(at)) return "next";
    if (past.has(at)) return "past";
    return families.founder(at) === founder ? "family" : "";
  };
}
