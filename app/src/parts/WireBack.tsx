import wire from "../skins/pixel/art/wire.png";
import { type PerSkin, useSkin } from "../skins/use-skin";
import { WholePicture } from "./WholePicture";

const PICTURES: PerSkin<string | null> = { pixel: wire, astra: null };

/** The blue floor that Retro puts behind the machines; Astra leaves the game in sight. */
export function WireBack() {
  const src = useSkin(PICTURES);
  return src && <WholePicture src={src} />;
}
