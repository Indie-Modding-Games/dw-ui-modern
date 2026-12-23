import arrows from "../assets/arrows.png";
import "../styles/arrow-mark.css";
import { type Rect, Sprite } from "./Sprite";

const SIDE = 128;
const SHEET = { src: arrows, width: 2 * SIDE, height: SIDE };
const UP: Rect = [0, 0, SIDE, SIDE];
const DOWN: Rect = [SIDE, 0, SIDE, SIDE];

/** Which way each one points; arrow-mark.css has its colour. */
const LOOKS = {
  stronger: UP,
  weaker: DOWN,
  liked: UP,
  disliked: DOWN,
  "to-pile": UP,
  "to-bin": UP,
  way: UP,
} as const;

export type ArrowLook = keyof typeof LOOKS;

/** A small arrow that points up, or down for what gets worse. */
export function ArrowMark({ look, size }: { look: ArrowLook; size: number }) {
  return <Sprite of={SHEET} rect={LOOKS[look]} scale={size / SIDE} look={`arrow-mark ${look}`} />;
}
