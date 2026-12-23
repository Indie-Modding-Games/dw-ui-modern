import crown from "../../assets/online/crown.png";
import device from "../../assets/online/device.png";
import dumbbell from "../../assets/online/dumbbell.png";
import egg from "../../assets/online/egg.png";
import swords from "../../assets/online/swords.png";
import tree from "../../assets/online/tree.png";

const ICONS: Readonly<Record<string, string>> = { crown, device, dumbbell, egg, swords, tree };

const MODE_ICONS: Readonly<Record<string, string>> = {
  campaign: tree,
  versus: swords,
  training: dumbbell,
  free: device,
};

function Icon({ src, size }: { src: string; size: number }) {
  return <img className="online-icon" src={src} style={{ width: size, height: size }} />;
}

/** An icon a player can have; one this game does not know is the egg. */
export function OnlineIcon({ name, size }: { name: string; size: number }) {
  return <Icon src={ICONS[name] ?? egg} size={size} />;
}

export function ModeIcon({ mode, size }: { mode: string; size: number }) {
  return <Icon src={MODE_ICONS[mode] ?? tree} size={size} />;
}
