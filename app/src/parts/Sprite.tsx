import { command } from "@adoriona/orion-host";
import { memo, useEffect, useState } from "react";

/** Left, top, width and height in pixels of the picture. */
export type Rect = readonly [left: number, top: number, width: number, height: number];

export interface Picture {
  src: string;
  width: number;
  height: number;
  /** Drawn pixel by pixel: enlarged, its pixels stay square. */
  pixelArt?: boolean;
}

/** The game's own pictures, which name one of their palettes. */
const PALETTE = "palette=";

const lookOf = (picture: Picture, look: string) => (picture.pixelArt ? `${look} pixel-art` : look);

const cutOf = (picture: Picture, [left, top, width, height]: Rect): string => {
  const across = (pixels: number) => `${(pixels / picture.width) * 100}%`;
  const down = (pixels: number) => `${(pixels / picture.height) * 100}%`;
  return `xywh(${across(left)} ${down(top)} ${across(width)} ${down(height)})`;
};

/** A piece of a picture, `scale` dp a pixel; in percent, as a pack can draw it at another size. */
export const Sprite = memo(function Sprite({
  of: picture,
  rect,
  scale = 1,
  look = "",
}: SpriteProps) {
  return (
    <img
      className={lookOf(picture, `sprite ${look}`)}
      src={picture.src}
      style={{
        width: rect[2] * scale,
        height: rect[3] * scale,
        objectViewBox: cutOf(picture, rect),
      }}
    />
  );
});

/** A piece of a picture that takes the size its class gives it. */
export const Cut = memo(function Cut({
  of: picture,
  rect,
  look,
}: {
  of: Picture;
  rect: Rect;
  look: string;
}) {
  return (
    <img
      className={lookOf(picture, look)}
      src={picture.src}
      style={{ objectViewBox: cutOf(picture, rect) }}
    />
  );
});

interface SpriteProps {
  of: Picture;
  rect: Rect;
  scale?: number;
  look?: string;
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
export function usePicture(reference: string): Picture | null {
  const [picture, setPicture] = useState<Picture | null>(null);
  useEffect(() => {
    let left = false;
    setPicture(null);
    if (reference !== "") {
      void load(reference).then((loaded) => {
        if (!left && loaded.src !== "") {
          setPicture({ ...loaded, pixelArt: reference.includes(PALETTE) });
        }
      });
    }
    return () => {
      left = true;
    };
  }, [reference]);
  return picture;
}
