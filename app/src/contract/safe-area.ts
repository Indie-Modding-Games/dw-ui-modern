import { useHostState } from "@adoriona/orion-react";
import { useSetting } from "./game";

export interface Insets {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** The size the window leaves to what has to be seen, in dp. */
export interface Room {
  width: number;
  height: number;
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

/** The part of the window that nothing covers; `unknown` before the host says how large it is. */
export function useRoom(unknown: Room): Room {
  const { width, height } = useHostState("host.look") ?? unknown;
  const { left, top, right, bottom } = useInsets();
  return { width: width - left - right, height: height - top - bottom };
}

/** Takes a background out of the safe part up to the window's edges; undefined when nothing is cut. */
export function useSpill(): Insets | undefined {
  const { left, top, right, bottom } = useInsets();
  if (left + top + right + bottom === 0) return undefined;
  return { left: -left, top: -top, right: -right, bottom: -bottom };
}
