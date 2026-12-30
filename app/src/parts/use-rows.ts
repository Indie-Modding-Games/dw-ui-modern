import { useCallback, useEffect, useRef, useState } from "react";
import { useActive } from "../contract/active";

export interface RowFocus {
  ref: (element: HTMLElement | null) => void;
  onFocus: () => void;
  onBlur: () => void;
  onPointerEnter: () => void;
  tabIndex: number;
}

export interface Rows {
  focused: string;
  row: (id: string) => RowFocus;
  focus: (id: string) => void;
  /** Leaves no entry of the page with the focus. */
  leave: () => void;
}

/**
 * The focus of the entries of a page: it starts on `first`, and nothing
 * moves it while the page does not take the input. The pointer brings it along,
 * so one entry at most is lit. `data-focus-wrap` on a box makes it go round.
 */
export function useRows(first: string, here = true): Rows {
  const active = useActive() && here;
  const elements = useRef(new Map<string, HTMLElement>());
  const [focused, setFocused] = useState("");
  const held = useRef("");
  const focus = useCallback((id: string) => elements.current.get(id)?.focus(), []);
  // Orion takes the focus from any element, also when the one that leaves no longer has it.
  const leave = () => elements.current.get(held.current)?.blur();

  useEffect(() => {
    if (active) focus(elements.current.has(focused) ? focused : first);
    // The focus goes back to its entry only when the page takes the input again.
  }, [active]);

  const row = (id: string): RowFocus => ({
    ref: (element) => {
      if (element) elements.current.set(id, element);
      else elements.current.delete(id);
    },
    onFocus: () => {
      held.current = id;
      setFocused(id);
    },
    onBlur: () => {
      if (held.current === id) held.current = "";
    },
    onPointerEnter: () => {
      if (active) focus(id);
    },
    tabIndex: active ? 0 : -1,
  });
  return { focused, row, focus, leave };
}
