import { useMemo } from "react";
import { type Families, familiesOf } from "../../../../../screens/pause/player/chart/families";
import {
  type Cell,
  type Chart,
  useChart,
} from "../../../../../screens/pause/player/chart/use-chart";
import { type Kin, useKin } from "../../../../../screens/pause/player/chart/use-kin";

/** Every form there is, and how they are related. A form is its place in `cells`. */
export interface Forest extends Chart {
  kin: Kin;
  families: Families;
}

export function useForest(): Forest {
  const chart = useChart();
  const { cells } = chart;
  const kin = useKin(cells.length);
  const families = useMemo(() => familiesOf(cells, kin), [cells, kin]);
  return { ...chart, kin, families };
}

/** The forms at some places, in the same order. */
export const formsAt = ({ cells }: Forest, places: readonly number[]): readonly Cell[] =>
  places.flatMap((at) => cells[at] ?? []);
