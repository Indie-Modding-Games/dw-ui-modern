import { useSetting } from "../../../contract/game";
import { useText } from "../../../contract/text";

/** How long is left for the partner to evolve, or how long it has waited when the player wants no more told. */
export function useEvolutionText(): string {
  const hours = useSetting("partner.evolution.hours") ?? 0;
  const check = useSetting("partner.evolution.check_hours") ?? -1;
  const left = Math.floor(useSetting("partner.evolution.hours_left") ?? -1);
  const counts = useSetting("evolution_timer_info") !== false && left >= 0;
  const inCheck = counts ? (left > 0 ? "evolution.left" : "evolution.due") : "evolution.value";
  return useText(`partner_menu.${check < 0 ? "hours.value" : inCheck}`, { hours, check, left });
}
