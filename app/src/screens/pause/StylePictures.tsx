import { useText } from "../../contract/text";
import { PackIcon } from "../../parts/PackIcon";
import { Sprite, usePicture } from "../../parts/Sprite";
import { type Pictured, STYLES } from "../../contract/screens/pause_menu/style-group";
import { type PerSkin, useSkin } from "../../skins/use-skin";
import { useOptionValue } from "../../contract/screens/pause_menu/use-option-value";
import type { Option } from "../../contract/screens/pause_menu/options";

const WIDTH = 464;
/** An icon of the bag there, in dp. */
const ICON: PerSkin<number> = { pixel: 48, astra: 64 };
const CELL = 16;
const CELLS_ACROSS = 16;

/** The bag's icons to compare, as the cell and the palette of the game's own sheet. */
const ITEMS = [
  [38, 17],
  [32, 8],
  [14, 9],
  [48, 3],
  [100, 19],
  [8, 8],
] as const;

type Style = (typeof STYLES)[number];

function Items({ style, size }: { style: Style; size: number }) {
  return (
    <div className="style-items">
      {ITEMS.map(([cell, palette]) => {
        const left = (cell % CELLS_ACROSS) * CELL;
        const top = Math.floor(cell / CELLS_ACROSS) * CELL;
        return (
          <PackIcon
            key={cell}
            icon={`/texture/etcdat/item?palette=${palette}`}
            rect={`${left} ${top} ${CELL} ${CELL}`}
            size={size}
            style={style}
          />
        );
      })}
    </div>
  );
}

function MapPicture({ style, width }: { style: Style; width: number }) {
  const picture = usePicture(`/style/map_art/${style}`);
  if (!picture) return null;
  return (
    <Sprite
      of={picture}
      rect={[0, 0, picture.width, picture.height]}
      scale={width / picture.width}
    />
  );
}

function StylePicture({ of: pictured, style, used, width, icon }: PictureProps) {
  const name = useText(`pause_menu.style.${style}`);
  const now = useText("pause_menu.style.now", { style: name });
  return (
    <div className={`style-picture ${style} ${used ? "in-use" : ""}`}>
      {pictured === "map_art" ? (
        <MapPicture style={style} width={width} />
      ) : (
        <Items style={style} size={icon} />
      )}
      <span className="style-name">{used ? now : name}</span>
    </div>
  );
}

interface PictureProps {
  of: Pictured;
  style: Style;
  used: boolean;
  /** Of the map, and of an icon of the bag, in dp. */
  width: number;
  icon: number;
}

interface PicturesProps {
  of: Pictured;
  option: Option;
  /** Where they have less room than beside the list. */
  width?: number;
  icon?: number;
}

/** The same thing in both styles, the one in use framed. */
export function StylePictures({ of: pictured, option, width = WIDTH, icon }: PicturesProps) {
  const value = useOptionValue(option);
  const usual = useSkin(ICON);
  return (
    <div className="option-side">
      {STYLES.map((style) => (
        <StylePicture
          key={style}
          of={pictured}
          style={style}
          used={value === style}
          width={width}
          icon={icon ?? usual}
        />
      ))}
    </div>
  );
}
