import marks from "../../assets/battle_arrows.png";
import { useQuery } from "../../contract/query";
import { useTexts } from "../../contract/text";
import { type Rect, Sprite } from "../../parts/Sprite";
import { WeatherIcon } from "../../parts/WeatherIcon";

const ARROW = { width: 11, height: 12 };
const ARROWS = { src: marks, width: 2 * ARROW.width, height: ARROW.height };
const UP: Rect = [0, 0, ARROW.width, ARROW.height];
const DOWN: Rect = [ARROW.width, 0, ARROW.width, ARROW.height];
const ICON = 40;
const SCALE = 16 / ARROW.width;

/** An arrow as tall as `scale` times its 12 pixels. */
export function PowerArrow({ up, scale }: { up: boolean; scale: number }) {
  return <Sprite of={ARROWS} rect={up ? UP : DOWN} scale={scale} />;
}

function Kinds({ keys, up }: { keys: readonly string[]; up: boolean }) {
  const names = useTexts(keys);
  if (keys.length === 0) return null;
  return (
    <div className="fight-weather-row">
      <PowerArrow up={up} scale={SCALE} />
      <span className="fight-weather-names">{names.join(" ")}</span>
    </div>
  );
}

/** The weather, and the techniques it makes stronger and weaker. */
export function BattleWeather() {
  const weather = useQuery("weather.battle", ["battle.changed", "battle.phase"]);
  if (!weather || weather.kind === "") return null;
  return (
    <div className="fight-weather">
      <WeatherIcon kind={weather.kind} size={ICON} />
      <Kinds keys={weather.up} up />
      <Kinds keys={weather.down} up={false} />
    </div>
  );
}
