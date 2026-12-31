import { useSetting } from "../../../../contract/game";
import { useText } from "../../../../contract/text";
import { useEvolutionText } from "../../../../screens/partner/status/use-evolution-text";
import { Fact } from "./Fact";
import { usePartnerText } from "./texts";

const WIDE = 330;

/** What the player's care adds up to. */
export function Raising({ extras }: { extras: boolean }) {
  const days = useSetting("partner.age") ?? 0;
  const weight = useSetting("partner.weight") ?? 0;
  const food = useSetting("partner.favorite_food") || "partner_menu.favorite_food.none";
  const favourite = useText(food);
  const foodLabel = useText("partner_menu.favorite_food");
  return (
    <div className="astra-partner-part">
      <div className="astra-partner-title">
        <span>{usePartnerText("care", "partner_menu.section.profile")}</span>
      </div>
      <div className="astra-pairs">
        <Fact
          label={useText("partner_menu.age")}
          value={useText("partner_menu.age.value", { days })}
        />
        <Fact
          label={useText("partner_menu.weight")}
          value={useText("partner_menu.weight.value", { weight })}
        />
        {extras && <Extras />}
        {useSetting("favorite_food") !== false && (
          <Fact label={foodLabel} value={favourite} room={WIDE} look="wide" />
        )}
      </div>
    </div>
  );
}

function Extras() {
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
      <Fact
        label={useText("partner_menu.battles")}
        value={String(useSetting("partner.battles") ?? 0)}
      />
      <Fact
        label={usePartnerText("mistakes", "partner_menu.care_mistakes")}
        value={String(useSetting("partner.care_mistakes") ?? 0)}
        room={60}
      />
    </>
  );
}
