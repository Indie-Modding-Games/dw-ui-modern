import { AHEAD, type Direction, nearest, spanOf } from "./spans";

const ENTRIES = "input, [tabindex]";

function wrapsAround(box: Element, direction: Direction): boolean {
  const axis = box.getAttribute("data-focus-wrap")?.trim();
  if (axis === undefined) return false;
  return axis !== (direction === "up" || direction === "down" ? "horizontal" : "vertical");
}

function wrapOf(from: Element, direction: Direction): Element | undefined {
  for (let box = from.parentElement; box; box = box.parentElement) {
    if (wrapsAround(box, direction)) return box;
  }
  return undefined;
}

export const takesFocus = (element: HTMLElement): boolean =>
  element.tabIndex >= 0 && element.dataset.disabled === undefined && element.checkVisibility();

export const entriesOf = (box: Element): HTMLElement[] =>
  [...box.querySelectorAll<HTMLElement>(ENTRIES)].filter(takesFocus);

/** The entry that way. In a box that wraps, one in the same line at the other end comes before one ahead in another line. */
export function next(
  root: Element,
  from: HTMLElement,
  direction: Direction,
): HTMLElement | undefined {
  const around = wrapOf(from, direction);
  const others = entriesOf(around ?? root).filter((element) => element !== from);
  const spans = new Map(others.map((element) => [element, spanOf(element, direction)]));
  const here = spanOf(from, direction);
  const ahead = nearest(here, spans);
  if (!around || spans.size === 0 || ahead?.aside === false) return ahead?.element;
  const back = here.end - Math.min(...[...spans.values()].map(({ start }) => start)) + 2 * AHEAD;
  const round = nearest({ ...here, start: here.start - back, end: here.end - back }, spans);
  return (round && !round.aside ? round : (ahead ?? round))?.element;
}
