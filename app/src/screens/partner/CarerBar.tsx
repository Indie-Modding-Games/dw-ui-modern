import { useQuery } from "../../contract/query";
import { useText } from "../../contract/text";
import { Bar } from "../../parts/Bar";
import { Key } from "../../parts/Prompt";

/** The carer's level under the panel, and the key of its achievements. */
export function CarerBar() {
  const carer = useQuery("carer.state");
  const label = useText("poop_care.bar.label");
  const level = useText(carer?.level_key ?? "");
  return (
    <div className="carer-bar">
      <span>{`${label}: ${level}`}</span>
      <span className="score">{useText("poop_care.bar.score", { score: carer?.score ?? 0 })}</span>
      <Bar fill={carer?.progress ?? 0} />
      <Key action="tab_next" />
      <span className="hint">{useText("poop_care.screen.open")}</span>
    </div>
  );
}
