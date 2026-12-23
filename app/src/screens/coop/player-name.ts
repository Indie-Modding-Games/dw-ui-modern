import { useSetting } from "../../contract/game";
import { useText } from "../../contract/text";

type Named =
  | "coop_hud.tag"
  | "coop_hud.notice"
  | "coop_battle.starter"
  | "coop_trade.other"
  | "coop_duel.other"
  | "coop_duel.first"
  | "coop_duel.second";

/** A player's name, or the words the game has for one without a name: "Guest 2". */
export function useNameOr(name: string, key: string, number: number): string {
  const unnamed = useText(key, { number });
  return name === "" ? unnamed : name;
}

export function usePlayerName(of: Named): string {
  const name = useSetting(`${of}.name`) ?? "";
  const key = useSetting(`${of}.name_key`) ?? "";
  return useNameOr(name, key, useSetting(`${of}.number`) ?? 0);
}
