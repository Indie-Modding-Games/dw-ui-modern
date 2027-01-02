import { textWidth } from "../../../../../../parts/text-width";
import type { Cell } from "../../../../../../screens/pause/player/chart/use-chart";
import { useFormName } from "../use-form-name";
import type { Tile } from "./layout";

const SIZE = 18;
const HEIGHT = 22;
const PADDING = 7;
const PAGE = { width: 956, bottom: 480 };
const EDGE = 4;

/** The name of the chosen form, under its tile or over it at the foot of the map. */
export function NameTag({ form, tile, side }: { form: Cell; tile: Tile; side: number }) {
  const name = useFormName(form);
  const width = Math.ceil(textWidth(name, "body") * SIZE) + PADDING * 2;
  const under = tile.y + side / 2 + 2;
  const top = under + HEIGHT > PAGE.bottom ? tile.y - side / 2 - HEIGHT - 2 : under;
  const left = Math.max(EDGE, Math.min(tile.x - width / 2, PAGE.width - width - EDGE));
  return (
    <div className="astra-map-name" style={{ left, top, width, height: HEIGHT }}>
      {name}
    </div>
  );
}
