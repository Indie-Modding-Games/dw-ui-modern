import { useSetting } from "../../contract/game";
import { ArrowMark, type ArrowLook } from "../../parts/ArrowMark";
import { WeatherIcon } from "../../parts/WeatherIcon";

const ICON_SIZE = 24;

const MARK_SIZE = 12;

function Weather({ kind, look }: { kind: string; look: ArrowLook }) {
  return (
    <div className="weather">
      <WeatherIcon kind={kind} size={ICON_SIZE} />
      <ArrowMark look={look} size={MARK_SIZE} />
    </div>
  );
}

/** The weather the partner likes and the one it dislikes. */
export function FavouriteWeather() {
  const likes = useSetting("partner.weather.likes") ?? "";
  const dislikes = useSetting("partner.weather.dislikes") ?? "";
  if (likes === "") return null;
  return (
    <div className="favourite-weather">
      <Weather kind={likes} look="liked" />
      <Weather kind={dislikes} look="disliked" />
    </div>
  );
}
