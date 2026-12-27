import { useMemo } from "react";
import { usePlaces } from "../../contract/places";

const SIDE = 16;

export interface ChartIcon {
  icon: string;
  rect: string;
}

/** The small pictures of the evolution chart, by the id and by the name of their species. */
export function useChart(): ReadonlyMap<string, ChartIcon> {
  const ids = usePlaces("player.chart.<n>.id");
  const names = usePlaces("player.chart.<n>.name");
  const sources = usePlaces("player.chart.<n>.source");
  const numbers = usePlaces("player.chart.<n>.<id>");
  return useMemo(() => {
    const icons = new Map<string, ChartIcon>();
    for (let at = 0; at < sources.rows; ++at) {
      const of = {
        icon: `/${sources.text(`${at}`)}`,
        rect: `${numbers.number(`${at}.u`)} ${numbers.number(`${at}.v`)} ${SIDE} ${SIDE}`,
      };
      icons.set(names.text(`${at}`), of);
      icons.set(ids.text(`${at}`), of);
    }
    icons.delete("");
    return icons;
  }, [ids, names, sources, numbers]);
}
