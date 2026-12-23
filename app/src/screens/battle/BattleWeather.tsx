import { useQuery } from "../../contract/query";
import { useTexts } from "../../contract/text";
import { ArrowMark } from "../../parts/ArrowMark";
import { WeatherIcon } from "../../parts/WeatherIcon";

const ICON = 40;
const ARROW = 16;

function Kinds({ keys, up }: { keys: readonly string[]; up: boolean }) {
  const names = useTexts(keys);
  if (keys.length === 0) return null;
  return (
    <div className="fight-weather-row">
      <ArrowMark look={up ? "stronger" : "weaker"} size={ARROW} />
      <span className="fight-weather-names">{names.join(" ")}</span>
    </div>
  );
}

/** The weather, and the techniques it makes stronger and weaker. */
export function BattleWeather({ led }: { led: boolean }) {
  const weather = useQuery("weather.battle", ["battle.changed", "battle.phase"]);
  if (!weather || weather.kind === "") return null;
  return (
    <div className={`fight-weather ${led ? "" : "under-strip"}`}>
      <WeatherIcon kind={weather.kind} size={ICON} />
      <Kinds keys={weather.up} up />
      <Kinds keys={weather.down} up={false} />
    </div>
  );
}
