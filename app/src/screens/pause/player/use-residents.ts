import { useMemo } from "react";
import { useSetting } from "../../../contract/game";
import { usePlaces } from "../../../contract/places";

export interface Resident {
  name: string;
  source: string;
  left: number;
  top: number;
  level: number;
  points: number;
  here: boolean;
}

const listOf = (text: string | null | undefined) => (text ? text.split(",") : []);

/** Who can live in the city; the names and the icons are the chart's. */
export function useResidents(): readonly Resident[] {
  const species = useSetting("player.city.species");
  const ids = useSetting("player.city.ids");
  const levels = useSetting("player.city.levels");
  const points = useSetting("player.city.points");
  const recruited = useSetting("player.city.recruited");
  const names = usePlaces("player.chart.<n>.name");
  const sources = usePlaces("player.chart.<n>.source");
  const chartIds = usePlaces("player.chart.<n>.id");
  const numbers = usePlaces("player.chart.<n>.<id>");
  return useMemo(() => {
    const placeOf = new Map<string, string>();
    for (let at = 0; at < names.rows; ++at) {
      placeOf.set(numbers.text(`${at}.index`), `${at}`);
      if (chartIds.text(`${at}`) !== "") placeOf.set(chartIds.text(`${at}`), `${at}`);
    }
    const [idList, levelList, pointList, hereList] = [ids, levels, points, recruited].map((text) =>
      listOf(text),
    );
    return listOf(species).map((one, at) => {
      const place = placeOf.get(idList![at] ?? "") ?? placeOf.get(one) ?? "";
      return {
        name: names.text(place),
        source: sources.text(place),
        left: numbers.number(`${place}.u`),
        top: numbers.number(`${place}.v`),
        level: Number(levelList![at] ?? 0),
        points: Number(pointList![at] ?? 0),
        here: hereList![at] === "1",
      };
    });
  }, [species, ids, levels, points, recruited, names, sources, chartIds, numbers]);
}
