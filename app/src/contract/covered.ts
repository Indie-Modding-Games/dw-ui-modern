import { useHostState } from "@adoriona/orion-react";

/** Whether a page opened from a menu is over it. */
export function useCovered(): boolean {
  const calendar = useHostState("screen.calendar")?.open ?? false;
  const carer = useHostState("screen.care_achievements")?.open ?? false;
  const collections = useHostState("screen.collections")?.open ?? false;
  const controls = useHostState("screen.controls")?.open ?? false;
  const notebook = useHostState("screen.notebook")?.open ?? false;
  return calendar || carer || collections || controls || notebook;
}
