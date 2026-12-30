import type { Size } from "../stage/size";
import type { Cut } from "./view";

const LEAST = 240;
const MOST = 7680;

/** `1280x720`, if a window can be so. */
export function sizeFrom(text: string | null): Size | undefined {
  const [, width, height] = /^(\d+)x(\d+)$/.exec(text ?? "") ?? [];
  const size = { width: Number(width), height: Number(height) };
  const fits = Object.values(size).every((side) => side >= LEAST && side <= MOST);
  return fits ? size : undefined;
}

export const sizeText = (size: Size | undefined): string =>
  size ? `${size.width}x${size.height}` : "";

/** `90,0,0,0`: a side that is not there, or is no number, has no cut. */
export function cutFrom(text: string | null): Cut {
  const [left = 0, top = 0, right = 0, bottom = 0] = (text ?? "")
    .split(",")
    .map((side) => Math.max(0, Number(side) || 0));
  return [left, top, right, bottom];
}

export const cutText = (cut: Cut): string => cut.join(",");
