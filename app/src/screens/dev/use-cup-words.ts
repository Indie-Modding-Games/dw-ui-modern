import { useSetting } from "../../contract/game";
import type { Words } from "./words";

/** What the button of the next cup says. */
export function useCupWords(): { any: boolean; words: Words } {
  const day = useSetting("dev_menu.next_cup") ?? 0;
  const words =
    day > 0 ? { key: "dev_menu.next_cup", values: { day } } : { key: "dev_menu.no_cup" };
  return { any: day > 0, words };
}
