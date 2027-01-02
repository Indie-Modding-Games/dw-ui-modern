import { memo } from "react";
import type { Cell } from "../../../../../../screens/pause/player/chart/use-chart";
import { FormPicture } from "../FormPicture";
import type { Tile } from "./layout";
import type { TileLook } from "./looks";

/** The pictures have 16 pixels: they are drawn at a whole number of halves of it. */
const PICTURE_STEP = 8;

interface MapTileProps {
  form: Cell;
  tile: Tile;
  side: number;
  look: TileLook;
  second: boolean;
  onPick: (at: number) => void;
}

/** A form in the map. */
export const MapTile = memo(function MapTile({
  form,
  tile: { at, x, y },
  side,
  look,
  second,
  onPick,
}: MapTileProps) {
  const picture = Math.floor((side - 2) / PICTURE_STEP) * PICTURE_STEP;
  return (
    <div
      className={`astra-map-tile ${look}`}
      style={{ left: x - side / 2, top: y - side / 2, width: side, height: side }}
      onClick={() => onPick(at)}
    >
      <FormPicture form={form} size={picture} second={second} />
    </div>
  );
});
