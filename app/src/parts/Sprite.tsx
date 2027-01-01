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

export const cutOf = (picture: Picture, [left, top, width, height]: Rect): string => {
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

const loading = new Map<string, Promise<void>>();
/** What the game answered, with an empty `src` for a picture the packs do not have. */
const answered = new Map<string, Picture>();

function load(reference: string): Promise<void> {
  let answer = loading.get(reference);
  if (!answer) {
    answer = command("host.image", { reference }).then((picture) => {
      answered.set(reference, {
        ...picture,
        pixelArt: reference.includes(PALETTE),
      });
    });
    loading.set(reference, answer);
  }
  return answer;
}

function useAnswered(reference: string): Picture | undefined {
  const [, setCount] = useState(0);
  const known = answered.get(reference);
  useEffect(() => {
    if (known || reference === "") return;
    let left = false;
    void load(reference).then(() => left || setCount((count) => count + 1));
    return () => {
      left = true;
    };
  }, [reference]);
  return known;
}

/** A picture of the packs, once the game has loaded it. */
export function usePicture(reference: string): Picture | null {
  const picture = useAnswered(reference);
  return picture && picture.src !== "" ? picture : null;
}

/** Pictures that are only of use together; null until the game has loaded them all, or when one is missing. */
export function usePictures(references: readonly string[]): readonly Picture[] | null {
  const [, setCount] = useState(0);
  useEffect(() => {
    let left = false;
    void Promise.all(references.map(load)).then(() => left || setCount((count) => count + 1));
    return () => {
      left = true;
    };
  }, [references.join()]);
  const found = references.flatMap((reference) => answered.get(reference) ?? []);
  const whole = found.length === references.length && found.every(({ src }) => src !== "");
  return whole ? found : null;
}

/** The source of a picture of the packs or, when they do not have it, of `other`; null until it is known. */
export function useSourceOr(reference: string, other: string): string | null {
  const picture = useAnswered(reference);
  if (reference === "") return other;
  return picture ? picture.src || other : null;
}
