import type { Control } from "../contract/game";
import { KeyFace } from "./KeyFace";
import { signOf, smallOf } from "./key-art";
import { usePicture } from "./Sprite";

const LETTERS = 2;

/** Whether the key is drawn, as its name is too long for a small place. */
export const isDrawn = ({ label }: Control): boolean => [...label].length > LETTERS;

/** The whole key as pixel art, or its name while the game has no picture of it. */
export function SmallArt({ of: control, dot }: { of: Control; dot: number }) {
  const picture = usePicture(smallOf(control));
  if (!picture) return <>{control.label}</>;
  const size = { width: picture.width * dot, height: picture.height * dot };
  return <img className="key-small" src={picture.src} style={size} />;
}

interface SmallKeyProps {
  of: Control;
  /** How big a point of the pixel art is. */
  dot: number;
}

/** A key in a small place: its name, its sign or the whole key as pixel art. */
export function SmallKey({ of: control, dot }: SmallKeyProps) {
  if (!isDrawn(control)) return <>{control.label}</>;
  if (control.face === "shapes" && signOf(control) !== "") return <KeyFace of={control} />;
  return <SmallArt of={control} dot={dot} />;
}
