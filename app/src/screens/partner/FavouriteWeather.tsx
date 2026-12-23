import icons from "../../assets/weather_icons.png";
import marks from "../../assets/weather_marks.png";
import { useSetting } from "../../contract/game";
import { Sprite } from "../../parts/Sprite";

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
const ICON = 64;
const ICONS = { src: icons, width: KINDS.length * ICON, height: ICON };
const ICON_SIZE = 24;

const MARK = { width: 11, height: 12 };
const MARKS = { src: marks, width: 2 * MARK.width, height: MARK.height };
const MARK_WIDTH = 12;

function Weather({ kind, mark }: { kind: string; mark: number }) {
  const place = KINDS.indexOf(kind);
  return (
    <div className="weather">
      {place >= 0 && (
        <Sprite of={ICONS} rect={[place * ICON, 0, ICON, ICON]} scale={ICON_SIZE / ICON} />
      )}
      <Sprite
        of={MARKS}
        rect={[mark * MARK.width, 0, MARK.width, MARK.height]}
        scale={MARK_WIDTH / MARK.width}
      />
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
      <Weather kind={likes} mark={0} />
      <Weather kind={dislikes} mark={1} />
    </div>
  );
}
