import { useMemo, useState } from "react";
import { useKept } from "../../../../../../contract/kept";
import { useTexts } from "../../../../../../contract/text";
import type { Cell } from "../../../../../../screens/pause/player/chart/use-chart";
import { alphabetOf, type Entry, followersOf, hitsOf, lettersOf } from "./letters";

export interface Search {
  /** Whether the letters are out. */
  open: boolean;
  query: string;
  alphabet: readonly string[];
  followers: ReadonlySet<string>;
  /** The forms found, and which of them is shown. */
  hits: readonly number[];
  shown: number;
  start: () => void;
  write: (query: string) => void;
  /** To the next one found, or to the one before. */
  turn: (step: number) => void;
  close: () => void;
}

/** Looks for a form by its name among those that the player knows, and tells which one to show. */
export function useSearch(cells: readonly Cell[], onFound: (at: number) => void): Search {
  const known = useMemo(() => cells.filter(({ raised }) => raised), [cells]);
  const names = useKept(useTexts(known.map(({ name }) => name)));
  const entries = useMemo(
    () => known.map(({ at }, row): Entry => ({ at, letters: lettersOf(names[row] ?? "") })),
    [known, names],
  );
  const alphabet = useMemo(() => alphabetOf(entries), [entries]);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(0);
  const hits = useMemo(() => hitsOf(entries, query), [entries, query]);
  const followers = useMemo(() => followersOf(entries, query), [entries, query]);

  const show = (found: readonly number[], which: number) => {
    setShown(which);
    const at = found[which];
    if (at !== undefined) onFound(at);
  };
  const write = (next: string) => {
    setQuery(next);
    show(hitsOf(entries, next), 0);
  };
  return {
    open,
    query,
    alphabet,
    followers,
    hits,
    shown,
    start: () => setOpen(true),
    write,
    turn: (step) => show(hits, (shown + step + hits.length) % Math.max(1, hits.length)),
    close: () => {
      setOpen(false);
      setQuery("");
      setShown(0);
    },
  };
}
