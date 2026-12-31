import { useQuery } from "../../../../contract/query";
import { useText } from "../../../../contract/text";
import { Prompt } from "../../../../parts/Prompt";

/** The carer's level, and the way to its achievements. */
export function CarerNote() {
  const carer = useQuery("carer.state");
  const label = useText("poop_care.bar.label");
  const level = useText(carer?.level_key ?? "");
  const score = useText("poop_care.bar.score", { score: carer?.score ?? 0 });
  return (
    <>
      <span className="astra-carer-level">{`${label}: ${level}`}</span>
      <span className="astra-carer-score">{score}</span>
      <Prompt action="tab_next" text="poop_care.screen.open" />
    </>
  );
}
