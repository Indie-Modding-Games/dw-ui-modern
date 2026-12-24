import { useQuery } from "../../contract/query";
import { useText, useTexts } from "../../contract/text";
import { CHANGE_TARGET, type Command } from "./commands";

/** Stands for the points while the text of a cost is asked for once for all the orders. */
const POINTS = "{mp}";

/** What each order's button says while it has no key: its name with its cost, or the foe it aims at. */
export function useOrderNames(commands: readonly Command[]): string[] {
  const folder = useQuery("battle.folder");
  const labels = useTexts(commands.map(({ label_key }) => label_key));
  const cost = useText("battle.mp_cost", { mp: POINTS });
  const target = useText("battle.folder.target");
  const foe = useText(folder?.target_key ?? "");
  const aimed = [foe, folder?.target_tag].filter(Boolean).join(" ");
  return commands.map(({ command, mp_cost }, at) => {
    const label = labels[at] ?? "";
    if (mp_cost > 0) return `${label} ${cost.replace(POINTS, String(mp_cost))}`;
    return command === CHANGE_TARGET && foe !== "" ? `${target}: ${aimed}` : label;
  });
}
