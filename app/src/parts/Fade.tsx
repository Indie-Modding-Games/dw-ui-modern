import { memo } from "react";
import fades from "../assets/fades.png";
import { Cut } from "./Sprite";

/** In the order of the sheet, which tools/art/make_icons.py draws. */
const FADES = [
  "fire",
  "ice",
  "nature",
  "darkness",
  "rare",
  "story",
  "classic",
  "champion",
  "gold",
  "rarity-0",
  "rarity-1",
  "rarity-2",
  "rarity-3",
  "shelf",
  "fresh",
] as const;
const WIDTH = 4;
const HEIGHT = 32;
const SHEET = { src: fades, width: FADES.length * WIDTH, height: HEIGHT };

export type FadeName = (typeof FADES)[number];

export const isFade = (name: string): name is FadeName =>
  (FADES as readonly string[]).includes(name);

/** A box filled from one colour at the top to another at the foot. */
export const Fade = memo(function Fade({ name }: { name: FadeName }) {
  // Without the edges of its column, where the next one would show.
  const left = FADES.indexOf(name) * WIDTH + 1;
  return <Cut of={SHEET} rect={[left, 0, WIDTH - 2, HEIGHT]} look="fade" />;
});
