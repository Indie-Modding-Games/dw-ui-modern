// The focus as Orion's core has it (orion-core's focus.rs and directional.rs), over the browser's own: the arrows go to
// the nearest entry that way, and the keys act on the one that has it.

type Direction = "up" | "down" | "left" | "right";

interface Span {
  start: number;
  end: number;
  crossStart: number;
  crossEnd: number;
}

/** What is not in line with the one that has the focus comes after what is. */
interface Score {
  aside: boolean;
  distance: number;
}

interface Bridge {
  __simulatorFocus?: (node: Node | undefined) => void;
  __orionDispatch?: (id: number, type: string, x: number, y: number, value?: string) => void;
}

const ARROWS: Readonly<Record<string, Direction>> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
};
const ENTRIES = "input, [tabindex]";
const OFF_AXIS = 2;
const ALIGNMENT = 0.1;
const AHEAD = 0.5;

const bridge = globalThis as Bridge;

function spanOf(element: Element, direction: Direction): Span {
  const { left, top, right, bottom } = element.getBoundingClientRect();
  if (direction === "down") return { start: top, end: bottom, crossStart: left, crossEnd: right };
  if (direction === "up") return { start: -bottom, end: -top, crossStart: left, crossEnd: right };
  if (direction === "right") return { start: left, end: right, crossStart: top, crossEnd: bottom };
  return { start: -right, end: -left, crossStart: top, crossEnd: bottom };
}

function scoreOf(from: Span, to: Span): Score | undefined {
  const middle = ({ start, end }: Span) => (start + end) / 2;
  const cross = ({ crossStart, crossEnd }: Span) => (crossStart + crossEnd) / 2;
  if (middle(to) <= middle(from) + AHEAD || to.end <= from.end) return undefined;
  const overlap = Math.min(to.crossEnd, from.crossEnd) - Math.max(to.crossStart, from.crossStart);
  const distance =
    Math.max(to.start - from.end, 0) +
    OFF_AXIS * Math.max(-overlap, 0) +
    ALIGNMENT * Math.abs(cross(to) - cross(from));
  return { aside: overlap <= 0, distance };
}

type Found = Score & { element: HTMLElement };

function nearest(from: Span, spans: ReadonlyMap<HTMLElement, Span>): Found | undefined {
  let best: Found | undefined;
  for (const [element, span] of spans) {
    const score = scoreOf(from, span);
    if (!score) continue;
    const order = best ? Number(score.aside) - Number(best.aside) : -1;
    if (order < 0 || (order === 0 && score.distance < best!.distance)) best = { ...score, element };
  }
  return best;
}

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

const takesFocus = (element: HTMLElement): boolean =>
  element.tabIndex >= 0 && element.dataset.disabled === undefined && element.checkVisibility();

const entriesOf = (box: Element): HTMLElement[] =>
  [...box.querySelectorAll<HTMLElement>(ENTRIES)].filter(takesFocus);

/** In a box that wraps, one in the same line at the other end comes before one ahead in another line. */
function next(root: Element, from: HTMLElement, direction: Direction): HTMLElement | undefined {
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

/** One already in view moves nothing; any other lands in the middle of its list. */
function bringIntoView(root: Element, element: HTMLElement, scale: number): void {
  for (let box = element.parentElement; box && box !== root; box = box.parentElement) {
    const target = element.getBoundingClientRect();
    const view = box.getBoundingClientRect();
    if (
      box.scrollHeight > box.clientHeight &&
      (target.top < view.top || target.bottom > view.bottom)
    ) {
      box.scrollTop += (target.top - view.top + target.bottom - view.bottom) / 2 / scale;
    }
    if (
      box.scrollWidth > box.clientWidth &&
      (target.left < view.left || target.right > view.right)
    ) {
      box.scrollLeft += (target.left - view.left + target.right - view.right) / 2 / scale;
    }
  }
}

/**
 * Hands Orion the focus and the keys. `idOf` is the id that Orion gives an element, and `scale` how many pixels of the
 * page a dp takes. Call it once Orion draws.
 */
export function followFocus(
  root: HTMLElement,
  idOf: (node: Node) => number | undefined,
  scale: () => number,
): void {
  const dispatch = bridge.__orionDispatch!;
  // Orion's DOM mode gives a place in pixels of the page.
  bridge.__orionDispatch = (id, type, x, y, value) =>
    dispatch(id, type, x / scale(), y / scale(), value);

  const tell = (element: Element, type: string) => {
    const id = idOf(element);
    if (id === undefined) return;
    const box = element.getBoundingClientRect();
    const origin = root.getBoundingClientRect();
    const [x, y] = [box.x + box.width / 2 - origin.x, box.y + box.height / 2 - origin.y];
    bridge.__orionDispatch!(id, type, x, y);
  };
  const give = (element: HTMLElement | undefined) => {
    if (!element) return;
    element.focus({ preventScroll: true });
    bringIntoView(root, element, scale());
  };
  const focused = (): HTMLElement | undefined => {
    const element = document.activeElement;
    return element instanceof HTMLElement && root.contains(element) && takesFocus(element)
      ? element
      : undefined;
  };

  // The element may have no style yet: it takes the focus after the frame that brought it.
  bridge.__simulatorFocus = (node) =>
    queueMicrotask(() => {
      if (node instanceof HTMLElement) give(takesFocus(node) ? node : undefined);
      else focused()?.blur();
    });
  root.addEventListener("focus", ({ target }) => tell(target as Element, "focus"), true);
  root.addEventListener("blur", ({ target }) => tell(target as Element, "blur"), true);
  root.addEventListener(
    "click",
    (event) => {
      if ((event.target as Element).closest("[data-disabled]")) event.stopImmediatePropagation();
    },
    true,
  );

  const move = (direction: Direction) => {
    const from = focused();
    give(from ? next(root, from, direction) : entriesOf(root)[0]);
  };
  const step = (back: boolean) => {
    const entries = entriesOf(root);
    const at = entries.indexOf(focused()!);
    give(entries.at((at + (back ? -1 : 1)) % entries.length));
  };
  addEventListener("keydown", (event) => {
    const { key, repeat, shiftKey } = event;
    const writes = document.activeElement instanceof HTMLInputElement;
    if (writes && !["ArrowUp", "ArrowDown", "Escape", "Tab"].includes(key)) return;
    const direction = ARROWS[key];
    if (direction) move(direction);
    else if (key === "Tab") step(shiftKey);
    else if ((key === "Enter" || key === " ") && !repeat) focused()?.click();
    else if (key === "Escape" && !repeat) tell(focused() ?? root, "cancel");
    else if (!["Enter", " "].includes(key)) return;
    event.preventDefault();
  });
}
