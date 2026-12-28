import { useInsets, useRoom } from "../../contract/safe-area";
import { useQuery } from "../../contract/query";
import { useTexts } from "../../contract/text";
import { ArrowMark } from "../../parts/ArrowMark";
import { STAGE } from "../../parts/Stage";
import { WeatherIcon } from "../../parts/WeatherIcon";
import { useWeatherEnd } from "./hint-room";

const ICON = 36;
const ARROW = 16;

function Kinds({ names, up }: { names: string; up: boolean }) {
  if (names === "") return null;
  return (
    <div className="fight-weather-row">
      <ArrowMark look={up ? "stronger" : "weaker"} size={ARROW} />
      <span className="fight-weather-names">{names}</span>
    </div>
  );
}

/** The weather, and the techniques it makes stronger and weaker; it leaves the foot when the hints reach it. */
export function BattleWeather({ led, hints }: { led: boolean; hints: number }) {
  const weather = useQuery("weather.battle", ["battle.changed", "battle.phase"]);
  const { width } = useRoom(STAGE, useInsets());
  const up = useTexts(weather?.up ?? []).join(" ");
  const down = useTexts(weather?.down ?? []).join(" ");
  const end = useWeatherEnd([up, down]);
  if (!weather || weather.kind === "") return null;
  const crowded = hints > 0 && end > width - hints;
  return (
    <div className={`fight-weather ${crowded ? (led ? "at-head" : "above-hints") : ""}`}>
      <WeatherIcon kind={weather.kind} size={ICON} />
      <Kinds names={up} up />
      <Kinds names={down} up={false} />
    </div>
  );
}
