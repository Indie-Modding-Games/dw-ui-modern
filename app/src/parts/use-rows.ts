import { useCallback, useEffect, useRef, useState } from "react";
import { cue, useStep } from "../contract/game";

export interface RowFocus {
  ref: (element: HTMLElement | null) => void;
  onFocus: () => void;
}

export interface Rows {
  focused: string;
  row: (id: string) => RowFocus;
  focus: (id: string) => void;
}

const DIRECTIONS = new Set(["up", "down", "left", "right"]);

function wrap(
  step: string,
  from: string,
  ids: readonly string[],
  bottom: readonly string[],
): string | undefined {
  if (ids.length < 2) return;
  if (step === "up" && from === ids[0]) return ids.at(-1);
  return step === "down" && bottom.includes(from) ? ids[0] : undefined;
}

/**
 * The focus of a column of entries: it starts on `first`, wraps at both ends and sounds when it
 * moves. `ids` are the entries that can take it, in order; `bottom` those with none below.
 */
export function useRows(
  ids: readonly string[],
  active: boolean,
  first: string,
  bottom: readonly string[] = ids.slice(-1),
): Rows {
  const elements = useRef(new Map<string, HTMLElement>());
  const expected = useRef("");
  const moved = useRef(false);
  const current = useRef("");
  const [focused, setFocused] = useState("");

  const focus = useCallback((id: string) => {
    const element = elements.current.get(id);
    if (!element) return;
    if (current.current !== id) expected.current = id;
    element.focus();
  }, []);

  useEffect(() => {
    if (active) focus(first);
    // Only opening the page moves the focus to its first entry.
  }, [active]);

  useStep((step) => {
    if (!active || !DIRECTIONS.has(step)) return;
    const wrapped = moved.current ? undefined : wrap(step, current.current, ids, bottom);
    if (wrapped !== undefined) focus(wrapped);
    if (moved.current || wrapped !== undefined) cue("move");
    moved.current = false;
  });

  const row = (id: string): RowFocus => ({
    ref: (element) => {
      if (element) elements.current.set(id, element);
      else elements.current.delete(id);
    },
    onFocus: () => {
      moved.current = expected.current !== id;
      expected.current = "";
      current.current = id;
      setFocused(id);
    },
  });
  return { focused, row, focus };
}
