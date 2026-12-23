import { useSetting } from "../../contract/game";
import { useText } from "../../contract/text";
import { Bar } from "../../parts/Bar";
import { SafeArea } from "../../parts/SafeArea";
import "../../styles/fishing.css";

const DANGER = 0.85;

/** How tight the line is. */
export function FishingHud() {
  const tension = Math.max(0, Math.min(1, useSetting("fishing_hud.tension") ?? 0));
  return (
    <SafeArea>
      <div className="line-gauge">
        <span>{useText("fishing.tension")}</span>
        <Bar
          look={tension >= DANGER ? "tension taut" : "tension"}
          fill={Math.round(tension * 100)}
        />
      </div>
    </SafeArea>
  );
}
