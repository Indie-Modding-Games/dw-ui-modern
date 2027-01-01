import { useSetting } from "../../../../contract/game";
import { useText } from "../../../../contract/text";
import { ArrowMark } from "../../../../parts/ArrowMark";
import { FitText } from "../../../../parts/FitText";
import { Glyph } from "../../../../parts/Glyph";
import { WeatherIcon } from "../../../../parts/WeatherIcon";
import { StageBadge } from "../../../../screens/partner/status/Marks";
import { Ails } from "./Care";
import { usePartnerText } from "./texts";

const ROOM = 234;
const LIVES = [0, 1, 2];

/** Who the partner is: how it looks, its name, its lives and what it likes. */
export function Portrait() {
  const species = useText(useSetting("partner.name") ?? "");
  const nickname = useSetting("partner.nickname") ?? "";
  const lives = useSetting("partner.lives") ?? 0;
  return (
    <div className="astra-partner-who">
      <div className="astra-portrait">
        <img className="astra-portrait-picture" src="host:runtime/partner-portrait" />
        <StageBadge />
        <Ails />
      </div>
      <div className="astra-partner-name">
        <FitText text={nickname || species} room={ROOM} size={31} />
      </div>
      {nickname !== "" && <span className="astra-partner-species">{species}</span>}
      <div className="astra-lives">
        <span className="astra-fact-label">{usePartnerText("lives", "partner_menu.lifetime")}</span>
        <div className="astra-hearts">
          {LIVES.map((place) => (
            <Glyph key={place} name={place < lives ? "life" : "no-life"} scale={0.85} />
          ))}
        </div>
      </div>
      <Food />
      <Weathers />
    </div>
  );
}

function Food() {
  const food = useSetting("partner.favorite_food") || "partner_menu.favorite_food.none";
  const name = useText(food);
  const title = useText("partner_menu.favorite_food");
  if (useSetting("favorite_food") === false) return null;
  return (
    <div className="astra-liking">
      <span className="astra-liking-title">{title}</span>
      <FitText text={name} room={ROOM} size={21} />
    </div>
  );
}

function Weathers() {
  const likes = useSetting("partner.weather.likes") ?? "";
  const dislikes = useSetting("partner.weather.dislikes") ?? "";
  const liked = usePartnerText("likes", "");
  const disliked = usePartnerText("dislikes", "");
  if (likes === "") return null;
  return (
    <>
      <Weather kind={likes} look="liked" title={liked} />
      <Weather kind={dislikes} look="disliked" title={disliked} />
    </>
  );
}

interface WeatherProps {
  kind: string;
  look: "liked" | "disliked";
  title: string;
}

function Weather({ kind, look, title }: WeatherProps) {
  const name = useText(kind && `weather.kind.${kind}`);
  return (
    <div className="astra-weather">
      <WeatherIcon kind={kind} size={32} />
      <ArrowMark look={look} size={18} />
      <div className="astra-weather-words">
        {title !== "" && <span className="astra-liking-title">{title}</span>}
        <span>{name}</span>
      </div>
    </div>
  );
}
