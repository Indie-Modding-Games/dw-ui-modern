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

/** Whether a notice lies where the minimap is. */
export function useMinimapCovered(): boolean {
  const software = useHostState("screen.software_notice")?.open ?? false;
  const screenshot = useHostState("screen.screenshot_notice")?.open ?? false;
  const problem = useHostState("screen.ui_notice")?.open ?? false;
  return software || screenshot || problem;
}
