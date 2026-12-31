import { useText } from "../../../../contract/text";
import { FitText } from "../../../../parts/FitText";
import type { Choice } from "../../../../screens/partner/tech/use-techniques";
import { Fact } from "./Fact";
import { stateOf, STATES } from "./TechGrid";
import { usePartnerText } from "./texts";

const NAME = { room: 276, size: 28 };

/** What the focused technique does; of one that the partner has not learnt, only whether it could. */
export function TechCard({ choice }: { choice: Choice }) {
  const state = stateOf(choice);
  const name = useText(choice.name);
  const word = useText(STATES[state]);
  return (
    <div className="astra-tech-card">
      <div className="astra-tech-name">
        <FitText text={choice.known ? name : "?"} {...NAME} />
      </div>
      <span className={`astra-tech-state ${state}`}>{word}</span>
      {choice.known && <Facts choice={choice} />}
    </div>
  );
}

function Facts({ choice: { power, mp, range, effect, boosted } }: { choice: Choice }) {
  const reach = useText(range > 0 ? `partner_menu.tech.range.${range}` : "");
  const does = useText(effect > 0 ? `partner_menu.tech.effect.${effect}` : "");
  const none = usePartnerText("none", "");
  const best = usePartnerText("boosted", "");
  return (
    <div className="astra-tech-facts">
      <Fact label={useText("partner_menu.tech.power")} value={String(power)} />
      <Fact label={useText("partner_menu.tech.mp")} value={String(mp)} />
      <Fact label={usePartnerText("range", "partner_menu.tech.range")} value={reach || "–"} />
      <Fact
        label={usePartnerText("effect", "partner_menu.tech.effect")}
        value={does || none || "–"}
      />
      {boosted && best !== "" && <span className="astra-tech-best">{best}</span>}
    </div>
  );
}
