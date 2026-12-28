import astra from "../skins/astra/art/marks.png";
import retro from "../skins/pixel/art/marks.png";
import { type PerSkin, useSkin } from "../skins/use-skin";
import { type Picture, type Rect, Sprite } from "./Sprite";

/** In dp; both sheets have the same places, and Astra's more pixels. */
const SHEET = { width: 960, height: 258 };
const SHEETS: PerSkin<Picture> = {
  pixel: { src: retro, ...SHEET, pixelArt: true },
  astra: { src: astra, ...SHEET },
};

/** A picture of the sheet of battles and needs. */
export function Mark({ rect, scale, look }: { rect: Rect; scale?: number; look?: string }) {
  return <Sprite of={useSkin(SHEETS)} rect={rect} scale={scale} look={look} />;
}
