import { useSetting } from "../../contract/game";

/** Whether nothing moves by itself: the player reduced the motion, or stopped the cards. */
export function useStill(): boolean {
  const reduced = useSetting("reduced_motion") === true;
  return useSetting("card_motion") === "off" || reduced;
}
