import device from "../../assets/online/device.png";
import icons from "../../assets/online/icons.png";
import { type Picture, type Rect, Sprite } from "../../parts/Sprite";

const SIDE = 128;
const SHEET: Picture = { src: icons, width: 11 * SIDE, height: SIDE };
const DEVICE: Picture = { src: device, width: 119, height: 119 };

interface Drawing {
  picture: Picture;
  rect: Rect;
}

const inSheet = (place: number): Drawing => ({
  picture: SHEET,
  rect: [place * SIDE, 0, SIDE, SIDE],
});

const EGG = inSheet(0);
const TREE = inSheet(4);
const DRAWINGS: ReadonlyMap<string, Drawing> = new Map([
  ["egg", EGG],
  ["crown", inSheet(1)],
  ["swords", inSheet(2)],
  ["dumbbell", inSheet(3)],
  ["tree", TREE],
  ["device", { picture: DEVICE, rect: [0, 0, DEVICE.width, DEVICE.height] }],
]);

const MODES: Readonly<Record<string, string>> = {
  campaign: "tree",
  versus: "swords",
  training: "dumbbell",
  free: "device",
};

function Icon({ drawing, size }: { drawing: Drawing; size: number }) {
  return (
    <div className="online-icon">
      <Sprite of={drawing.picture} rect={drawing.rect} scale={size / drawing.rect[2]} />
    </div>
  );
}

/** An icon a player can have; one this game does not know is the egg. */
export function OnlineIcon({ name, size }: { name: string; size: number }) {
  return <Icon drawing={DRAWINGS.get(name) ?? EGG} size={size} />;
}

export function ModeIcon({ mode, size }: { mode: string; size: number }) {
  return <Icon drawing={DRAWINGS.get(MODES[mode] ?? "") ?? TREE} size={size} />;
}
