import { useSetting } from "../../contract/game";
import { useText } from "../../contract/text";
import { type ChartIcon, useChart } from "./use-chart";

export interface Partner {
  name: string;
  /** The key of the text of its level. */
  level: string;
  picture: ChartIcon | undefined;
}

export function usePartner(): Partner {
  const named = useSetting("dev_menu.partner.name") ?? "";
  const species = useSetting("dev_menu.partner.species") ?? "";
  const level = useSetting("dev_menu.partner.level") ?? 0;
  const own = useText(species === "" ? "" : `species.digimon_names.${species}`);
  const chart = useChart();
  return {
    name: named || own,
    level: level > 0 ? `pause_menu.chart_level.${level}` : "",
    picture: chart.get(species) ?? chart.get(own),
  };
}
