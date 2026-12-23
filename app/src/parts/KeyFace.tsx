import "../styles/key-face.css";
import type { Control } from "../contract/game";
import { signOf } from "./key-art";
import { usePicture } from "./Sprite";

/** What a key or button shows: its name, or its sign on a pad that marks its buttons with one. */
export function KeyFace({ of: control }: { of: Control }) {
  const sign = usePicture(signOf(control));
  return sign ? <img className="key-sign" src={sign.src} /> : <>{control.label}</>;
}
