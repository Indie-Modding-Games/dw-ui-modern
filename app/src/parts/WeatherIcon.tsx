import icons from "../assets/weather_icons.png";
import { Sprite } from "./Sprite";

const KINDS = [
  "clear",
  "cloudy",
  "light_rain",
  "heavy_rain",
  "light_snow",
  "heavy_snow",
  "fog",
  "storm",
  "wind",
];
const ICON = 128;
const ICONS = { src: icons, width: KINDS.length * ICON, height: ICON };

export function WeatherIcon({ kind, size }: { kind: string; size: number }) {
  const place = KINDS.indexOf(kind);
  if (place < 0) return null;
  return <Sprite of={ICONS} rect={[place * ICON, 0, ICON, ICON]} scale={size / ICON} />;
}
