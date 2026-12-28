import { useSetting } from "../../contract/game";
import { useText } from "../../contract/text";
import { ArrowMark, type ArrowLook } from "../../parts/ArrowMark";
import { FitText } from "../../parts/FitText";
import { WeatherIcon } from "../../parts/WeatherIcon";
import { type PerSkin, useSkin } from "../../skins/use-skin";

const MARK = 18;
const NAME = { room: 90, size: 17 };
const SIZES: PerSkin<{ icon: number; named: boolean }> = {
  pixel: { icon: 36, named: false },
  astra: { icon: 30, named: true },
};

function Weather({ kind, look }: { kind: string; look: ArrowLook }) {
  const { icon, named } = useSkin(SIZES);
  const name = useText(named && kind !== "" ? `weather.kind.${kind}` : "");
  return (
    <div className="weather">
      <WeatherIcon kind={kind} size={icon} />
      <ArrowMark look={look} size={MARK} />
      {named && (
        <div className="weather-name">
          <FitText text={name} {...NAME} face="small" />
        </div>
      )}
    </div>
  );
}

/** The weather the partner likes and the one it dislikes. */
export function FavouriteWeather() {
  const likes = useSetting("partner.weather.likes") ?? "";
  const dislikes = useSetting("partner.weather.dislikes") ?? "";
  const heading = useText(useSkin(SIZES).named ? "partner_menu.weather.label" : "");
  if (likes === "") return null;
  return (
    <div className="favourite-weather">
      {heading !== "" && <div className="weather-heading">{heading}</div>}
      <Weather kind={likes} look="liked" />
      <Weather kind={dislikes} look="disliked" />
    </div>
  );
}
