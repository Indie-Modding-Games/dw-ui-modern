import type { ReactNode } from "react";
import { usePicture } from "../../parts/Sprite";
import type { Entry } from "./notebook";
import { type Kinds, drawingOf } from "./notebook-art";

export interface Size {
  width: number;
  height: number;
}

interface PictureProps {
  reference: string;
  /** The box it stands in the middle of. */
  room: Size;
  /** Fills the box and is cut at its edges, in place of standing whole in it. */
  cover?: boolean;
  look?: string;
}

/** A picture of the packs in its own shape. */
export function Picture({ reference, room, cover = false, look = "" }: PictureProps) {
  const picture = usePicture(reference);
  if (!picture) return null;
  const across = room.width / picture.width;
  const down = room.height / picture.height;
  if (cover) {
    const scale = Math.max(across, down);
    const width = (across / scale) * 100;
    const height = (down / scale) * 100;
    const objectViewBox = `xywh(${(100 - width) / 2}% ${(100 - height) / 2}% ${width}% ${height}%)`;
    return (
      <img
        className={`notebook-picture ${look}`}
        src={picture.src}
        style={{ width: room.width, height: room.height, objectViewBox }}
      />
    );
  }
  const scale = Math.min(across, down);
  const width = picture.width * scale;
  const height = picture.height * scale;
  return (
    <img
      className={`notebook-picture ${look}`}
      src={picture.src}
      style={{ left: (room.width - width) / 2, top: (room.height - height) / 2, width, height }}
    />
  );
}

/** Comes out from left to right, as something being drawn or written. */
export function Wiped({ on, children }: { on: boolean; children: ReactNode }) {
  if (!on) return children;
  return (
    <div className="notebook-wipe">
      <div className="notebook-wiped">{children}</div>
    </div>
  );
}

interface DrawingProps {
  of: Entry;
  kinds: Kinds;
  room: Size;
  /** Fills the box, but for a pencil drawing, which always stands whole. */
  cover?: boolean;
  /** The level it had until now, when the player has not seen it change. */
  before?: number;
}

/** An entry as well as it is known: pencil and ink are drawn, colour spreads over them. */
export function Drawing({ of: entry, kinds, room, cover, before }: DrawingProps) {
  const now = drawingOf(entry.drawing, kinds[entry.level]);
  const was = before === undefined ? now : drawingOf(entry.drawing, kinds[before]);
  const kind = kinds[entry.level];
  if (now === was) return <Picture reference={now} room={room} cover={cover && kind !== "pen"} />;
  const drawn = kind === "pen" || kind === "ink";
  return (
    <>
      {was !== "" && (
        <Picture
          reference={was}
          room={room}
          cover={cover && kinds[before ?? 0] !== "pen"}
          look="notebook-gone"
        />
      )}
      <Wiped on={drawn}>
        <Picture
          reference={now}
          room={room}
          cover={cover && kind !== "pen"}
          look={drawn ? "" : "notebook-bloom"}
        />
      </Wiped>
    </>
  );
}
