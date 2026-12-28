import device from "../../assets/online/device.png";
import icons from "../../assets/online/icons.png";
import partner from "../../assets/menu/partner.png";
import player from "../../assets/menu/player.png";
import { type Picture, type Rect, Sprite } from "../../parts/Sprite";
import retroIcons from "../../skins/pixel/art/online.png";
import wood from "../../skins/pixel/art/online_wood.png";
import { type PerSkin, useSkin } from "../../skins/use-skin";

/** The icons of the sheet of each skin, in its order. */
const IN_SHEET = [
  "egg",
  "crown",
  "swords",
  "dumbbell",
  "tree",
  "avatar",
  "search",
  "info",
  "copy",
  "check",
  "play",
] as const;
type InSheet = (typeof IN_SHEET)[number];

const PICTURES = {
  device: { src: device, width: 119, height: 119 },
  partner: { src: partner, width: 128, height: 128 },
  player: { src: player, width: 128, height: 128 },
  wood: { src: wood, width: 196, height: 160 },
} as const satisfies Record<string, Picture>;

export type IconName = InSheet | keyof typeof PICTURES;

const SHEETS: PerSkin<{ src: string; side: number }> = {
  pixel: { src: retroIcons, side: 48 },
  astra: { src: icons, side: 128 },
};

const isInSheet = (name: string): name is InSheet => (IN_SHEET as readonly string[]).includes(name);

/** An icon of the online screens, as large as fits a square of `size`. */
export function Icon({ name, size }: { name: IconName; size: number }) {
  const { src, side } = useSkin(SHEETS);
  if (!isInSheet(name)) {
    const picture = PICTURES[name];
    const { width, height } = picture;
    return drawn(picture, [0, 0, width, height], size);
  }
  const sheet = { src, width: IN_SHEET.length * side, height: side };
  return drawn(sheet, [IN_SHEET.indexOf(name) * side, 0, side, side], size);
}

function drawn(picture: Picture, rect: Rect, size: number) {
  return (
    <div className="online-icon">
      <Sprite of={picture} rect={rect} scale={size / Math.max(rect[2], rect[3])} />
    </div>
  );
}

const PLAYERS: readonly string[] = ["egg", "device", "crown", "swords", "tree", "dumbbell"];

/** An icon a player can have; one this game does not know is the egg. */
export function OnlineIcon({ name, size }: { name: string; size: number }) {
  return <Icon name={PLAYERS.includes(name) ? (name as IconName) : "egg"} size={size} />;
}

const CAMPAIGN: PerSkin<IconName> = { pixel: "device", astra: "partner" };

const MODES: ReadonlyMap<string, IconName> = new Map([
  ["versus", "swords"],
  ["training", "dumbbell"],
  ["free", "tree"],
]);

export function ModeIcon({ mode, size }: { mode: string; size: number }) {
  const campaign = useSkin(CAMPAIGN);
  return <Icon name={MODES.get(mode) ?? campaign} size={size} />;
}
