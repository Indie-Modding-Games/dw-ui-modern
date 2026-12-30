import { useHostState } from "@adoriona/orion-react";
import { useControl } from "./game";

/** Whether the player uses the buttons on the screen: the game plays them as a pad of their own. */
export function useTouch(): boolean {
  const device = useHostState("host.device");
  const { touch } = useControl("confirm");
  return touch || device === "touch";
}

export const usePad = (): boolean => useHostState("host.device") === "gamepad";
