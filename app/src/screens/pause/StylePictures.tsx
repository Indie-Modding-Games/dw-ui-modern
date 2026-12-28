import { useText } from "../../contract/text";
import { PackIcon } from "../../parts/PackIcon";
import { Sprite, usePicture } from "../../parts/Sprite";
import { type Pictured, STYLES } from "./style-group";
import { type PerSkin, useSkin } from "../../skins/use-skin";
import { useOptionValue } from "./use-option-value";
import type { Option } from "./options";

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

function Items({ style }: { style: Style }) {
  const size = useSkin(ICON);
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

function MapPicture({ style }: { style: Style }) {
  const picture = usePicture(`/style/map_art/${style}`);
  if (!picture) return null;
  return (
    <Sprite
      of={picture}
      rect={[0, 0, picture.width, picture.height]}
      scale={WIDTH / picture.width}
    />
  );
}

function StylePicture({ of: pictured, style, used }: PictureProps) {
  const name = useText(`pause_menu.style.${style}`);
  const now = useText("pause_menu.style.now", { style: name });
  return (
    <div className={`style-picture ${style} ${used ? "in-use" : ""}`}>
      {pictured === "map_art" ? <MapPicture style={style} /> : <Items style={style} />}
      <span className="style-name">{used ? now : name}</span>
    </div>
  );
}

interface PictureProps {
  of: Pictured;
  style: Style;
  used: boolean;
}

/** The same thing in both styles, the one in use framed. */
export function StylePictures({ of: pictured, option }: { of: Pictured; option: Option }) {
  const value = useOptionValue(option);
  return (
    <div className="option-side">
      {STYLES.map((style) => (
        <StylePicture key={style} of={pictured} style={style} used={value === style} />
      ))}
    </div>
  );
}
