import { useSetting } from "../contract/game";
import { useSkin } from "../skins/use-skin";
import { DRAWINGS, drawnIcon } from "./drawn-icons";
import { type Rect, Sprite, usePicture } from "./Sprite";

/** The style the player can give the small pictures: the game's own or ours. */
export type IconStyle = "classic" | "retail";

interface PackIconProps {
  icon: string;
  /** As the game gives it, "x y w h"; the whole picture without one. */
  rect: string;
  size: number;
  /** Instead of the player's. */
  style?: IconStyle;
}

/** An icon of the packs that fits a square of `size` dp. */
export function PackIcon({ icon, rect, size, style }: PackIconProps) {
  const chosen = useSetting("item_art");
  const drawings = useSkin(DRAWINGS);
  const drawn = (style ?? chosen) === "classic" ? null : drawnIcon(drawings, icon, rect);
  const picture = usePicture(drawn ? "" : icon);
  if (drawn) {
    const { picture: sheet, rect: piece } = drawn;
    return <Sprite of={sheet} rect={piece} scale={size / Math.max(piece[2], piece[3])} />;
  }
  if (!picture) return null;
  const [left = 0, top = 0, width = 0, height = 0] = rect.split(" ").map(Number);
  const piece: Rect =
    width > 0 && height > 0 ? [left, top, width, height] : [0, 0, picture.width, picture.height];
  return <Sprite of={picture} rect={piece} scale={size / Math.max(piece[2], piece[3])} />;
}
