import { useSetting } from "../../contract/game";
import type { Option } from "./options";

/** Whether less motion keeps the cards still, whatever this option holds. */
export function useStilled(option: Option): boolean {
  const reduced = useSetting("reduced_motion") === true;
  return option.name === "card_motion" && reduced;
}
