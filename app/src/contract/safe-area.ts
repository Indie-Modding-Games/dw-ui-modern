import { createContext, useContext } from "react";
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

/** How many times under its size this screen is drawn, so a low or narrow window shows it whole. */
export const Fit = createContext(1);

/** The size of the window for this screen, in dp; undefined before the host says it. */
export function useWindow(): Room | undefined {
  const fit = useContext(Fit);
  const look = useHostState("host.look");
  return look && { width: look.width / fit, height: look.height / fit };
}

/** How far a cut-out or a system bar reaches in from each side, in dp. */
export function useInsets(): Insets {
  const fit = useContext(Fit);
  const unit = (useHostState("host.look")?.unit ?? 1) * fit;
  return {
    left: (useSetting("safe_area.left") ?? 0) / unit,
    top: (useSetting("safe_area.top") ?? 0) / unit,
    right: (useSetting("safe_area.right") ?? 0) / unit,
    bottom: (useSetting("safe_area.bottom") ?? 0) / unit,
  };
}

/** As much on the left as on the right, so what stands in the middle of the window stays there. */
export function centredInsets({ left, top, right, bottom }: Insets): Insets {
  const side = Math.max(left, right);
  return { left: side, top, right: side, bottom };
}

/** The least a box keeps from the side of the room that is left when both sides give way alike. */
const EDGE = 6;

/** Where a box that hangs `from` the left stands, for one that also keeps clear of the other side's cut-out. */
export function boxLeft({ left, right }: Insets, from: number): number {
  return Math.max(from, Math.max(left, right) + EDGE - left);
}

/** How far the part of the window that a screen stands in is from each side of it. */
export const Area = createContext<Insets>({ left: 0, top: 0, right: 0, bottom: 0 });

/** The size of `area`, the one this stands in when left out; `unknown` before the host says the window's. */
export function useRoom(unknown: Room, area?: Insets): Room {
  const { width, height } = useWindow() ?? unknown;
  const around = useContext(Area);
  const { left, top, right, bottom } = area ?? around;
  return { width: width - left - right, height: height - top - bottom };
}

/** Takes a background out of its area up to the window's edges; undefined when nothing is cut. */
export function useSpill(): Insets | undefined {
  const { left, top, right, bottom } = useContext(Area);
  if (left + top + right + bottom === 0) return undefined;
  return { left: -left, top: -top, right: -right, bottom: -bottom };
}
