import { useSetting } from "../../../../contract/game";
import { usePlaces } from "../../../../contract/places";
import {
  type Outlook,
  outlookOf,
  type Requirements,
  requirementsOf,
  scoreOf,
} from "./requirements";
import type { Cell } from "./use-chart";

/** What the forms of the chart ask, in the words of the game. */
export interface ChartRequirements {
  /** Whether the player wants to see them, and the game has them. */
  on: boolean;
  /** The partner's next evolution, for its own tree. */
  outlookFor: (source: Cell) => Outlook | undefined;
  /** What a target asks of the form it comes from, one of whose `targets` it is. */
  of: (target: Cell, source: Cell, targets: readonly Cell[]) => Requirements;
  /** Whether the partner could become it now; undefined for a form that is not the partner's next. */
  isReady: (target: Cell, source: Cell) => boolean | undefined;
}

export function useRequirements(cells: readonly Cell[]): ChartRequirements {
  const wanted = useSetting("evolution_requirements") === true;
  const ready = useSetting("evoreq.ready") === true;
  const hours = useSetting("evoreq.hours") ?? "";
  const random = useSetting("evoreq.random") === true;
  const asked = usePlaces("evoreq.req.<id>");
  const scores = usePlaces("evoreq.partner.<id>");
  const partner = outlookOf(useSetting("evoreq.partner") ?? "");
  const on = wanted && ready;

  const outlookFor = (source: Cell) =>
    on && partner?.species === source.species ? partner : undefined;
  const scoreFor = (target: Cell, source: Cell) =>
    outlookFor(source) ? scoreOf(scores.text(`${target.species}`)) : undefined;

  return {
    on,
    outlookFor,
    of: (target, source, targets) =>
      requirementsOf({
        target,
        source,
        targets,
        cells,
        requirement: asked.text(`${target.species}`),
        hours,
        random,
        outlook: outlookFor(source),
        score: scoreFor(target, source),
      }),
    isReady: (target, source) => {
      const outlook = outlookFor(source);
      if (!outlook) return undefined;
      return scoreFor(target, source)?.passes === true || outlook.next === target.species;
    },
  };
}
