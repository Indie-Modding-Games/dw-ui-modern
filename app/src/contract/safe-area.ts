import { useHostState } from "@adoriona/orion-react";
import { useSetting } from "./game";

export interface Insets {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** How far a cut-out or a system bar reaches in from each side, in dp. */
export function useInsets(): Insets {
  const unit = useHostState("host.look")?.unit ?? 1;
  return {
    left: (useSetting("safe_area.left") ?? 0) / unit,
    top: (useSetting("safe_area.top") ?? 0) / unit,
    right: (useSetting("safe_area.right") ?? 0) / unit,
    bottom: (useSetting("safe_area.bottom") ?? 0) / unit,
  };
}
