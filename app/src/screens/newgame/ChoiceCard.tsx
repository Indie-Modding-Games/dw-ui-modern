import { useLabel } from "../../contract/text";
import type { Choice, Side } from "./choices";

/** More ways than these differ in a number alone, so only the first and the one chosen are told. */
const MOST = 3;

/** What each way of the chosen row means, side by side, with the one in use lit. */
export function ChoiceCard({ choice }: { choice: Choice }) {
  const { label, sides, at, needs } = choice;
  const told = sides.length > MOST ? [0, Math.max(1, at)] : sides.map((_, each) => each);
  const why = useLabel(needs ?? "");
  return (
    <div className="setup-choice">
      <span className="setup-choice-name">{useLabel(label)}</span>
      {told.map((each) => (
        <SideBox key={each} side={sides[each]!} on={each === at} />
      ))}
      {why !== "" && <span className="setup-choice-needs">{why}</span>}
    </div>
  );
}

function SideBox({ side, on }: { side: Side; on: boolean }) {
  const about = useLabel(side.about);
  return (
    <div className={`setup-way ${on ? "on" : ""}`}>
      <span className="setup-way-name">{useLabel(side.name)}</span>
      {about !== "" && <span className="setup-way-about">{about}</span>}
    </div>
  );
}
