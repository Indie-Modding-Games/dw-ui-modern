import { useSetting } from "../../../../contract/game";
import { useText } from "../../../../contract/text";
import { useEvolutionText } from "../../../../screens/partner/status/use-evolution-text";
import { Fact } from "./Fact";
import { usePartnerText } from "./texts";

/** How far its life has come, and what its next form depends on. */
export function Life({ extras }: { extras: boolean }) {
  const days = useSetting("partner.age") ?? 0;
  const weight = useSetting("partner.weight") ?? 0;
  const weighed = useText("partner_menu.weight.value", { weight });
  return (
    <div className="astra-partner-box half">
      <div className="astra-partner-title">
        {usePartnerText("life", "partner_menu.section.profile")}
      </div>
      <Fact
        label={useText("partner_menu.age")}
        value={useText("partner_menu.age.value", { days })}
      />
      {extras && <Ahead />}
      <Fact label={useText("partner_menu.weight")} value={weighed} />
      {extras && <Counts />}
    </div>
  );
}

function Ahead() {
  const hours = useSetting("partner.lifetime_hours") ?? 0;
  const told = useSetting("evolution_timer_info") !== false;
  const short = useSetting("partner.life_short") === true && told;
  return (
    <>
      <Fact
        label={usePartnerText("lifetime", "partner_menu.lifetime")}
        value={useText("partner_menu.hours.value", { hours })}
        look={short ? "short" : ""}
      />
      <Fact label={useText("partner_menu.evolution")} value={useEvolutionText()} />
    </>
  );
}

function Counts() {
  const battles = useSetting("partner.battles") ?? 0;
  const mistakes = useSetting("partner.care_mistakes") ?? 0;
  return (
    <>
      <Fact label={useText("partner_menu.battles")} value={String(battles)} />
      <Fact
        label={usePartnerText("mistakes", "partner_menu.care_mistakes")}
        value={String(mistakes)}
        room={60}
      />
    </>
  );
}
