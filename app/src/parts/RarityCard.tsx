import astra from "../skins/astra/art/rarities.png";
import retro from "../skins/pixel/art/rarities.png";
import { type PerSkin, useSkin } from "../skins/use-skin";
import { type Picture, Sprite } from "./Sprite";

/** In dp; Astra's sheet has more pixels. */
const SHEET = { width: 180, height: 36 };
const SHEETS: PerSkin<Picture> = {
  pixel: { src: retro, ...SHEET, pixelArt: true },
  astra: { src: astra, ...SHEET },
};

/** The little card in the colour of a rarity; nothing for -1. */
export function RarityCard({ rarity }: { rarity: number }) {
  const sheet = useSkin(SHEETS);
  if (rarity < 0) return null;
  return <Sprite of={sheet} rect={[36 * rarity, 0, 36, 36]} />;
}
