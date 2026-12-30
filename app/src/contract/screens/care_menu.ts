import { closeScreen, send, useSetting, useStep } from "../game";
import type { Answer, GameEvent } from "../names";
import { useQuery } from "../query";
import { useText } from "../text";

export type Need = Answer<"partner.care">["rows"][number];

const SCOLD = "scold";
const BAG: readonly GameEvent[] = ["bag.changed"];
const close = () => closeScreen("care_menu");

/** Whether there is something to do about it from here; the other needs only explain themselves. */
export const canTend = ({ need, filter, slot }: Need): boolean =>
  filter !== "" || slot !== null || need === SCOLD;

/** Opens the bag on what helps, spends the item at hand or scolds. */
export function tend({ need, filter, slot }: Need): void {
  if (filter !== "") {
    close();
    send("open_partner_menu", `shortcut:items:${filter}`);
  } else if (slot !== null) {
    send("bag_use", slot);
  } else if (need === SCOLD) {
    close();
    send("scold");
  }
}

export interface NeedTexts {
  name: string;
  help: string;
}

export function useNeedTexts({ need, slot, item, item_count: count }: Need): NeedTexts {
  const name = useText(`care_menu.need.${need}`);
  const used = useText(slot === null ? "" : item);
  const help = useText(`care_menu.help.${slot === null ? need : "toilet_item"}`, {
    item: used,
    count,
  });
  return { name, help };
}

/** What came of an item that was spent here without a scene, or "". */
export function useCareResult(): string {
  const name = useText(useSetting("bag.result_item") ?? "");
  return useText(useSetting("bag.result") ?? "", { name });
}

/** What the partner needs now, the most pressing first; undefined until the game answers. It closes on cancel. */
export function useNeeds(): readonly Need[] | undefined {
  useStep((step) => {
    if (step === "cancel" || step === "menu") close();
  });
  return useQuery("partner.care", BAG)?.rows;
}
