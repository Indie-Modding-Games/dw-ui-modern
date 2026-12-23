import icons from "../../assets/map/icons.png";
import type { Rect } from "../../parts/Sprite";

const SHEET = { width: 648, height: 504 };
const SIDE = 72;
const STEP = 80;
const MARGIN = 8;
const ROWS = [
  ["shop", "restaurant", "toilet", "training", "fishing", "save", "drinks", "boat"],
  ["bird", "arena", "play", "cards", "visited", "flag", "search", "filters"],
  ["home", "plus", "minus", "legend", "arrow", "sun", "moon", "close"],
  ["lift", "below", "disc", "ring", "arrows"],
] as const;

const PIECES = new Map<string, Rect>([
  ...ROWS.flatMap((names, down) =>
    names.map((name, across): [string, Rect] => [
      name,
      [MARGIN + across * STEP, MARGIN + down * STEP, SIDE, SIDE],
    ]),
  ),
  ["pin", [8, 328, 120, 164]],
  ["shade", [144, 328, 120, 48]],
]);

/** Degrees from an arrow to the right, by the side of the map it leaves by. */
const TURNS: Record<string, number> = {
  southeast: 45,
  south: 90,
  southwest: 135,
  west: 180,
  northwest: 225,
  north: 270,
  northeast: 315,
};

interface MapIconProps {
  name: string;
  look?: string;
  /** Where an arrow points. */
  side?: string;
}

/** A white drawing of the map, in the size and the colour its style gives it. */
export function MapIcon({ name, look = "", side = "" }: MapIconProps) {
  const [left, top, width, height] = PIECES.get(name) ?? PIECES.get("disc")!;
  const across = (pixels: number) => `${(pixels / SHEET.width) * 100}%`;
  const down = (pixels: number) => `${(pixels / SHEET.height) * 100}%`;
  return (
    <img
      className={`map-icon ${look}`}
      src={icons}
      style={{
        objectViewBox: `xywh(${across(left)} ${down(top)} ${across(width)} ${down(height)})`,
        transform: `rotate(${TURNS[side] ?? 0}deg)`,
      }}
    />
  );
}
