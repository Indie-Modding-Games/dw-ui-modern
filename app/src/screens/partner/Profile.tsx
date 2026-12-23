import { useSetting } from "../../contract/game";
import { usePlaces } from "../../contract/places";
import { useText } from "../../contract/text";
import { FavouriteWeather } from "./FavouriteWeather";

/** How far apart the lines are, by how many of the optional ones show. */
const PACKING = ["short", "", "close"];
const STAGES = ["", "fresh", "in_training", "rookie", "champion", "ultimate", "mega"];

export function StatusLine({
  label,
  value,
  look = "",
}: {
  label: string;
  value: string;
  look?: string;
}) {
  return (
    <div className={`status-line ${look}`}>
      <span className="line-label">{useText(label)}</span>
      <span className="line-value">{value}</span>
    </div>
  );
}

function Portrait() {
  const level = useSetting("partner.profile.level") ?? 0;
  const stage = STAGES[level] ?? "";
  const name = useText(stage === "" ? "" : `pause_menu.chart_level.${level}`);
  return (
    <div className="portrait">
      <img className="portrait-picture" src="host:runtime/partner-portrait" />
      {stage !== "" && (
        <div className={`stage-badge ${stage}`}>
          <span>{name}</span>
        </div>
      )}
    </div>
  );
}

function ConditionName({ text }: { text: string }) {
  return <span>{useText(text)}</span>;
}

function Conditions() {
  const count = useSetting("partner.condition.count") ?? 0;
  const conditions = usePlaces("partner.condition.<n>.key");
  const none = useText("partner_menu.condition.none");
  return (
    <div className={`conditions ${count === 0 ? "none" : ""}`}>
      {count === 0 && <span>{none}</span>}
      {Array.from({ length: count }, (_, row) => (
        <ConditionName key={row} text={conditions.text(`${row}`)} />
      ))}
    </div>
  );
}

function FavouriteFood() {
  const food = useSetting("partner.favorite_food") || "partner_menu.favorite_food.none";
  return <StatusLine label="partner_menu.favorite_food" value={useText(food)} />;
}

function Head({ species }: { species: string }) {
  const nickname = useSetting("partner.nickname") ?? "";
  const lives = useSetting("partner.lives") ?? 0;
  return (
    <div className="profile-head">
      <span className="partner-name">{nickname === "" ? species : nickname}</span>
      <FavouriteWeather />
      <div className="lives">
        <span>{useText("partner_menu.lives", { lives })}</span>
      </div>
    </div>
  );
}

/** Who the partner is: over the cards, beside its portrait. */
export function Profile({ extras }: { extras: boolean }) {
  const species = useText(useSetting("partner.name") ?? "");
  const food = useSetting("favorite_food") !== false;
  const days = useSetting("partner.age") ?? 0;
  const weight = useSetting("partner.weight") ?? 0;
  const mistakes = useSetting("partner.care_mistakes") ?? 0;
  const battles = useSetting("partner.battles") ?? 0;
  return (
    <>
      <Portrait />
      <div className={`profile ${PACKING[Number(food) + Number(extras)]}`}>
        <Head species={species} />
        <StatusLine label="partner_menu.species" value={species} />
        <StatusLine label="partner_menu.age" value={useText("partner_menu.age.value", { days })} />
        <StatusLine
          label="partner_menu.weight"
          value={useText("partner_menu.weight.value", { weight })}
        />
        {food && <FavouriteFood />}
        {extras && (
          <div className="line-pair">
            <StatusLine label="partner_menu.care_mistakes" value={String(mistakes)} />
            <StatusLine label="partner_menu.battles" value={String(battles)} />
          </div>
        )}
        <Conditions />
      </div>
    </>
  );
}
