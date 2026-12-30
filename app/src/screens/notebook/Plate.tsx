import { useSourceOr } from "../../parts/Sprite";
import type { Size } from "./Drawing";
import { art } from "./notebook-art";

/** A picture of the notebook itself, as large as said. */
export function Plate({ name, size, look = "" }: { name: string; size: Size; look?: string }) {
  const src = useSourceOr(art(name), "");
  return src ? <img className={`notebook-picture ${look}`} src={src} style={{ ...size }} /> : null;
}
