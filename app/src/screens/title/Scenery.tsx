import dawn from "../../assets/title/dawn.png";
import dawnMenu from "../../assets/title/dawn_menu.png";
import day from "../../assets/title/day.png";
import dayMenu from "../../assets/title/day_menu.png";
import night from "../../assets/title/night.png";
import nightMenu from "../../assets/title/night_menu.png";
import sunset from "../../assets/title/sunset.png";
import sunsetMenu from "../../assets/title/sunset_menu.png";
import { useSetting } from "../../contract/game";
import { useWindow } from "../../contract/safe-area";

interface Scene {
  /** The hour it starts at. */
  from: number;
  /** The island with the logo on it. */
  sharp: string;
  /** The same view out of focus, to stand behind a box. */
  soft: string;
}

const NIGHT: Scene = { from: 20, sharp: night, soft: nightMenu };
const DAY: Scene = { from: 8, sharp: day, soft: dayMenu };
const SCENES: readonly Scene[] = [
  NIGHT,
  { from: 17, sharp: sunset, soft: sunsetMenu },
  DAY,
  { from: 5, sharp: dawn, soft: dawnMenu },
];
/** Width over height of every picture. */
const SHAPE = 64 / 27;

const sceneAt = (hour: number | null | undefined): Scene =>
  hour == null ? DAY : (SCENES.find((scene) => hour >= scene.from) ?? NIGHT);

/** The island at the player's hour, over the whole window. */
export function Scenery({ soft }: { soft: boolean }) {
  const scene = sceneAt(useSetting("title.hour"));
  const window = useWindow();
  if (!window) return null;
  const width = Math.max(window.width, window.height * SHAPE);
  const height = width / SHAPE;
  return (
    <img
      className="title-scenery"
      src={soft ? scene.soft : scene.sharp}
      style={{
        width,
        height,
        left: (window.width - width) / 2,
        top: (window.height - height) / 2,
      }}
    />
  );
}
