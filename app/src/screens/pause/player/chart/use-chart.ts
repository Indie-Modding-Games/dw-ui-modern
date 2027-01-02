import { useMemo } from "react";
import { useSetting } from "../../../../contract/game";
import { type Places, usePlaces } from "../../../../contract/places";
import { stageOf } from "../../../../parts/stages";
import { layOut, type Place, type Species } from "./layout";

/** The species the series calls Megas, in their order; the others follow them. */
const MEGA_ORDER = new Map([
  ["houo", 1],
  ["hkab", 2],
  ["mtet", 3],
  ["muge", 4],
]);
const LATER = 100;
const MEGA = "mega";
/** The level whose name the Megas have; the game may still count them one below. */
const MEGA_LEVEL = 6;

export interface Cell extends Place {
  at: number;
  /** The number the game knows the species by. */
  species: number;
  id: string;
  name: string;
  source: string;
  left: number;
  top: number;
  level: number;
  /** Its level, with the Megas after all the others. */
  order: number;
  /** The colours of its stage. */
  stage: string | undefined;
  /** The key of the name of its stage. */
  stageName: string;
  raised: boolean;
}

export interface Chart {
  cells: readonly Cell[];
  pages: number;
  /** The partner's cell. */
  partner: Cell | undefined;
  /** The name of a partner that is not on the chart. */
  outside: string;
}

interface Lists {
  numbers: Places;
  ids: Places;
  names: Places;
  sources: Places;
  levels: Places;
}

function useLists(): Lists {
  const numbers = usePlaces("player.chart.<n>.<id>");
  const ids = usePlaces("player.chart.<n>.id");
  const names = usePlaces("player.chart.<n>.name");
  const sources = usePlaces("player.chart.<n>.source");
  const levels = usePlaces("player.chart.<n>.level");
  return useMemo(
    () => ({ numbers, ids, names, sources, levels }),
    [numbers, ids, names, sources, levels],
  );
}

function megaRank(id: string, listed: ReadonlySet<string>, canonical: boolean): number | undefined {
  const order = MEGA_ORDER.get(id);
  if (canonical && order !== undefined) return order;
  return listed.has(id) ? (order ?? LATER) : undefined;
}

/** The evolution chart: who is on it, where, and who was raised. */
export function useChart(): Chart {
  const lists = useLists();
  const count = useSetting("player.chart.count") ?? 0;
  const raised = useSetting("player.chart.raised") ?? "";
  const mega = useSetting("player.chart.mega") ?? "";
  const partner = Math.floor(useSetting("player.chart.partner") ?? -1);
  const partnerName = useSetting("player.chart.partner_name") ?? "";
  const canonical = useSetting("canonical_stages") === true;

  return useMemo(() => {
    const { numbers, ids, names, sources, levels } = lists;
    const listed = new Set(mega.split(","));
    const known = new Set((raised.match(/\d+/g) ?? []).map(Number));
    known.add(partner);
    const species: Species[] = Array.from({ length: count }, (_, at) => ({
      at,
      id: ids.text(`${at}`),
      x: numbers.number(`${at}.x`),
      y: numbers.number(`${at}.y`),
      mega: megaRank(ids.text(`${at}`), listed, canonical),
    }));
    const places = layOut(species);
    const cells = species.map(({ at, id, mega: rank }): Cell => {
      const level = Math.floor(levels.number(`${at}`));
      const order = rank === undefined ? level : MEGA_LEVEL;
      const stage = stageOf(level);
      const canonicalStage = MEGA_ORDER.has(id) ? MEGA : stage;
      return {
        ...places.get(at)!,
        at,
        species: Math.floor(numbers.number(`${at}.index`)),
        id,
        name: names.text(`${at}`),
        source: sources.text(`${at}`),
        left: numbers.number(`${at}.u`),
        top: numbers.number(`${at}.v`),
        level,
        order,
        stage: rank === undefined ? stage : MEGA,
        stageName: canonical
          ? `pause_menu.chart_stage.${canonicalStage}`
          : `pause_menu.chart_level.${order}`,
        raised: known.has(Math.floor(numbers.number(`${at}.index`))),
      };
    });
    const own = cells.find((cell) => cell.species === partner);
    return {
      cells,
      pages: Math.max(1, ...cells.map(({ page }) => page + 1)),
      partner: own,
      outside: partner >= 0 && own === undefined ? partnerName : "",
    };
  }, [lists, count, raised, mega, partner, partnerName, canonical]);
}
