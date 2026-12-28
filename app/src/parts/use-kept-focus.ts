import { type FocusEvent, type PointerEvent, useRef } from "react";

const TABINDEX = "tabindex";
const FOCUSABLE = /^(button|input)$/i;

function takesFocus(element: Element): boolean {
  const index = element.getAttribute(TABINDEX);
  return index === null ? FOCUSABLE.test(element.tagName) : Number(index) >= 0;
}

/** Whether a press on `target` gives the focus to something inside `box`. */
function givesFocus(target: Element, box: Element): boolean {
  let at: Element | null = target;
  while (at && at !== box && !takesFocus(at)) at = at.parentNode as Element | null;
  return at !== null && at !== box;
}

function isInside(element: Element, box: Element): boolean {
  let at: Element | null = element;
  while (at && at !== box) at = at.parentNode as Element | null;
  return at === box;
}

/** A press on nothing leaves the focus where it was: a menu always has a row for the keys. */
export function useKeptFocus() {
  const last = useRef<HTMLElement | null>(null);
  return {
    onFocus: ({ target }: FocusEvent<HTMLElement>) => {
      last.current = target;
    },
    onPointerDown: ({ target, currentTarget }: PointerEvent<HTMLElement>) => {
      if (givesFocus(target as Element, currentTarget)) return;
      if (last.current && isInside(last.current, currentTarget)) last.current.focus();
    },
  };
}
