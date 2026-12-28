import { useSetting } from "../../../contract/game";
import { useText } from "../../../contract/text";
import { type PerSkin, useSkin } from "../../../skins/use-skin";
import { FavouriteWeather } from "../FavouriteWeather";
import { Field } from "../Field";
import { Conditions, Life, Marks, StageBadge } from "./Marks";
import { Meters } from "./Meters";
import { Parameters } from "./Parameters";
import { useActiveHours } from "./use-active-hours";
import { useOriginalLabels } from "./use-original-labels";
import "../../../styles/partner-status.css";

/** Astra has no room for the marks and the hours, and says what its numbers count. */
const WITH_MARKS: PerSkin<boolean> = { pixel: true, astra: false };

const BOXES = ["profile", "condition", "parameter"] as const;

function Heading({ of: name }: { of: string }) {
  return <div className={`status-heading ${name}`}>{useText(`partner_menu.section.${name}`)}</div>;
}

function Portrait() {
  return (
    <div className="portrait">
      <img className="portrait-picture" src="host:runtime/partner-portrait" />
    </div>
  );
}

function useCounted(key: string, name: string, value: number): string {
  const counted = useText(key, { [name]: value });
  return useSkin(WITH_MARKS) ? String(value) : counted;
}

function Names() {
  const species = useText(useSetting("partner.name") ?? "");
  const nickname = useSetting("partner.nickname") ?? "";
  return (
    <>
      <Field name="name" label="partner_menu.name" value={nickname === "" ? species : nickname} />
      <Field name="species" label="partner_menu.species" value={species} />
    </>
  );
}

function Body() {
  const age = useCounted("partner_menu.age.value", "days", useSetting("partner.age") ?? 0);
  const weight = useSetting("partner.weight") ?? 0;
  const weighed = useCounted("partner_menu.weight.value", "weight", weight);
  return (
    <>
      <Field name="age" label="partner_menu.age" value={age} />
      <Field name="weight" label="partner_menu.weight" value={weighed} />
    </>
  );
}

function FavouriteFood() {
  const food = useSetting("partner.favorite_food") || "partner_menu.favorite_food.none";
  return <Field name="food" label="partner_menu.favorite_food" value={useText(food)} />;
}

function ActiveHours({ extras }: { extras: boolean }) {
  return <Field name="active" label="partner_menu.profile.active" value={useActiveHours(extras)} />;
}

function useEvolutionText(): string {
  const hours = useSetting("partner.evolution.hours") ?? 0;
  const check = useSetting("partner.evolution.check_hours") ?? -1;
  const left = Math.floor(useSetting("partner.evolution.hours_left") ?? -1);
  const counts = useSetting("evolution_timer_info") !== false && left >= 0;
  const inCheck = counts ? (left > 0 ? "evolution.left" : "evolution.due") : "evolution.value";
  return useText(`partner_menu.${check < 0 ? "hours.value" : inCheck}`, { hours, check, left });
}

function Extras() {
  const mistakes = useSetting("partner.care_mistakes") ?? 0;
  const battles = useSetting("partner.battles") ?? 0;
  const hours = useSetting("partner.lifetime_hours") ?? 0;
  const told = useSetting("evolution_timer_info") !== false;
  const short = useSetting("partner.life_short") === true && told;
  return (
    <>
      <Field name="battles" label="partner_menu.battles" value={String(battles)} />
      <Field name="mistakes" label="partner_menu.care_mistakes" value={String(mistakes)} />
      <Field
        name="lifetime"
        label="partner_menu.lifetime"
        value={useText("partner_menu.hours.value", { hours })}
        look={short ? "life-short" : ""}
      />
      <Field name="evolution" label="partner_menu.evolution" value={useEvolutionText()} />
    </>
  );
}

export function StatusPage({ extras }: { extras: boolean }) {
  const labels = useOriginalLabels();
  const withMarks = useSkin(WITH_MARKS);
  return (
    <>
      {BOXES.map((name) => (
        <div key={name} className={`status-box ${name}`} />
      ))}
      {BOXES.map((name) => (
        <Heading key={name} of={name} />
      ))}
      <Names />
      {useSetting("favorite_food") !== false && <FavouriteFood />}
      <Body />
      {extras && <Extras />}
      {withMarks && <ActiveHours extras={extras} />}
      {withMarks && <Marks />}
      <FavouriteWeather />
      <Portrait />
      <StageBadge />
      <Life label={labels.life} />
      <Conditions />
      <Meters labels={labels} extras={extras} />
      <Parameters />
    </>
  );
}
