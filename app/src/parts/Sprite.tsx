import { command } from "@adoriona/orion-host";
import { useEffect, useState } from "react";

/** Left, top, width and height in pixels of the picture. */
export type Rect = readonly [left: number, top: number, width: number, height: number];

export interface Picture {
  src: string;
  width: number;
  height: number;
}

/** A piece of a picture, `scale` dp a pixel; in percent, as a pack can draw it at another size. */
export function Sprite({ of: picture, rect, scale = 1 }: SpriteProps) {
  const [left, top, width, height] = rect;
  const across = (pixels: number) => `${(pixels / picture.width) * 100}%`;
  const down = (pixels: number) => `${(pixels / picture.height) * 100}%`;
  return (
    <img
      className="sprite"
      src={picture.src}
      style={{
        width: width * scale,
        height: height * scale,
        objectViewBox: `xywh(${across(left)} ${down(top)} ${across(width)} ${down(height)})`,
      }}
    />
  );
}

interface SpriteProps {
  of: Picture;
  rect: Rect;
  scale?: number;
}

const loading = new Map<string, Promise<Picture>>();

function load(reference: string): Promise<Picture> {
  let picture = loading.get(reference);
  if (!picture) {
    picture = command("host.image", { reference });
    loading.set(reference, picture);
  }
  return picture;
}

/** A picture of the packs, once the game has loaded it. */
function usePicture(reference: string): Picture | null {
  const [picture, setPicture] = useState<Picture | null>(null);
  useEffect(() => {
    let left = false;
    setPicture(null);
    if (reference !== "") {
      void load(reference).then((loaded) => {
        if (!left && loaded.src !== "") setPicture(loaded);
      });
    }
    return () => {
      left = true;
    };
  }, [reference]);
  return picture;
}

/** An icon of the packs that fits a square of `size` dp; `rect` as the game gives it, "x y w h". */
export function PackIcon({ icon, rect, size }: { icon: string; rect: string; size: number }) {
  const picture = usePicture(icon);
  if (!picture) return null;
  const [left = 0, top = 0, width = 0, height = 0] = rect.split(" ").map(Number);
  const piece: Rect =
    width > 0 && height > 0 ? [left, top, width, height] : [0, 0, picture.width, picture.height];
  return <Sprite of={picture} rect={piece} scale={size / Math.max(piece[2], piece[3])} />;
}
