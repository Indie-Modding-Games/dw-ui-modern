// Which entry is the nearest one that way: orion-core's directional.rs.

export type Direction = "up" | "down" | "left" | "right";

/** An element along a direction, which grows that way, and across it. */
export interface Span {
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

const OFF_AXIS = 2;
const ALIGNMENT = 0.1;
export const AHEAD = 0.5;

export function spanOf(element: Element, direction: Direction): Span {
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

export function nearest(from: Span, spans: ReadonlyMap<HTMLElement, Span>): Found | undefined {
  let best: Found | undefined;
  for (const [element, span] of spans) {
    const score = scoreOf(from, span);
    if (!score) continue;
    const order = best ? Number(score.aside) - Number(best.aside) : -1;
    if (order < 0 || (order === 0 && score.distance < best!.distance)) best = { ...score, element };
  }
  return best;
}
