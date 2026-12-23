import { useHostState } from "@adoriona/orion-react";

/** Whether a page opened from a menu is over it. */
export function useCovered(): boolean {
  const carer = useHostState("screen.care_achievements")?.open ?? false;
  const collections = useHostState("screen.collections")?.open ?? false;
  return carer || collections;
}
