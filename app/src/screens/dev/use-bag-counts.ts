import { command, type CommandArgs } from "@adoriona/orion-host";
import { useEffect, useState } from "react";
import { useSetting } from "../../contract/game";

const slotAt = (slot: number) =>
  command("query.bag.slot", { args: JSON.stringify([slot]) } as CommandArgs<"query.bag.slot">);

/** How many of each item the player has now, by the key of its name. */
export async function bagNow(): Promise<ReadonlyMap<string, number>> {
  const [slots = 0] = await command("query.bag.count", { args: "[]" });
  const held = await Promise.all(Array.from({ length: slots }, (_, slot) => slotAt(slot)));
  const counts = new Map<string, number>();
  for (const [stack] of held) {
    if (!stack?.name) continue;
    counts.set(stack.name, (counts.get(stack.name) ?? 0) + (stack.count ?? 0));
  }
  return counts;
}

/** The same, asked again after each answer of the menu. */
export function useBagCounts(wanted: boolean): ReadonlyMap<string, number> {
  const [counts, setCounts] = useState<ReadonlyMap<string, number>>(new Map());
  const answer = useSetting("dev_menu.answer");
  useEffect(() => {
    if (!wanted) return undefined;
    let left = false;
    void bagNow().then((now) => left || setCounts(now));
    return () => {
      left = true;
    };
  }, [wanted, answer]);
  return counts;
}
