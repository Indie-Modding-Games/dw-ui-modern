import astra from "../skins/astra/art/glyphs.png";
import retro from "../skins/pixel/art/glyphs.png";
import { type PerSkin, useSkin } from "../skins/use-skin";
import { type Picture, type Rect, Sprite } from "./Sprite";

/** In dp; both sheets have the same places, and Astra's more pixels. */
const SHEET = { width: 576, height: 153 };
const SHEETS: PerSkin<Picture> = {
  pixel: { src: retro, ...SHEET, pixelArt: true },
  astra: { src: astra, ...SHEET },
};

const wide = (left: number, top: number): Rect => [left, top, 36, 36];
const face = (left: number): Rect => [left, 120, 33, 33];

const GLYPHS = {
  "type-1": wide(336, 0),
  "type-2": wide(372, 0),
  "type-3": wide(408, 0),
  injured: wide(444, 0),
  hungry: wide(480, 0),
  sleepy: wide(516, 0),
  needs_toilet: wide(0, 48),
  sick: wide(36, 48),
  sulking: wide(72, 48),
  tired: wide(108, 48),
  life: [396, 84, 36, 33],
  "no-life": [432, 84, 36, 33],
  happy: [468, 84, 33, 33],
  sad: [501, 84, 33, 33],
  virus: [426, 120, 27, 33],
  strict: face(99),
  lenient: face(132),
  hp: face(165),
  mp: face(198),
  offense: face(231),
  defense: face(264),
  speed: face(297),
  brains: [396, 120, 30, 33],
  "full-hp": face(330),
  "full-mp": face(363),
  "number-hp": [453, 120, 24, 24],
  "number-offense": [477, 120, 24, 24],
  "number-defense": [501, 120, 24, 24],
  "number-mp": [525, 120, 24, 24],
  "number-speed": [549, 120, 24, 24],
  "effect-1": wide(36, 84),
  "effect-2": wide(72, 84),
  "effect-3": wide(108, 84),
  "effect-4": wide(144, 84),
  gain: wide(180, 84),
} as const satisfies Readonly<Record<string, Rect>>;

export type GlyphName = keyof typeof GLYPHS;

export const isGlyph = (name: string): name is GlyphName => name in GLYPHS;

export function Glyph({ name, scale, look }: { name: GlyphName; scale?: number; look?: string }) {
  return <Sprite of={useSkin(SHEETS)} rect={GLYPHS[name]} scale={scale} look={look} />;
}

/** The two pictures of a specialty, one after the other. */
const SPECIALTIES: readonly (readonly [Rect, Rect])[] = [
  [wide(144, 48), wide(180, 48)],
  [wide(216, 48), wide(252, 48)],
  [wide(288, 48), wide(324, 48)],
  [wide(360, 48), wide(396, 48)],
  [wide(432, 48), wide(468, 48)],
  [wide(504, 48), wide(540, 48)],
  [wide(0, 48), wide(0, 84)],
];

export const isSpecialty = (special: number): boolean => SPECIALTIES[special] !== undefined;

interface SpecialtyProps {
  special: number;
  second: boolean;
  scale?: number;
}

export function Specialty({ special, second, scale }: SpecialtyProps) {
  const sheet = useSkin(SHEETS);
  const rects = SPECIALTIES[special];
  return rects ? <Sprite of={sheet} rect={rects[second ? 1 : 0]} scale={scale} /> : null;
}
