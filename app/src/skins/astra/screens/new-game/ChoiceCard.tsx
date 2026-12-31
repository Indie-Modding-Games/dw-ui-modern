import type { Choice, Side } from "./choices";
import { useNewGameText } from "./texts";

/** More ways than these differ in a number alone, so only the first and the one chosen are told. */
const MOST = 3;

/** What each way of the chosen row means, side by side, with the one in use lit. */
export function ChoiceCard({ choice }: { choice: Choice }) {
  const { label, sides, at, needs } = choice;
  const told = sides.length > MOST ? [0, Math.max(1, at)] : sides.map((_, each) => each);
  const why = useNewGameText(needs ?? { own: "", game: "" });
  return (
    <div className="astra-choice">
      <span className="astra-choice-name">{useNewGameText(label)}</span>
      {told.map((each) => (
        <SideBox key={each} side={sides[each]!} on={each === at} />
      ))}
      {why !== "" && <span className="astra-choice-needs">{why}</span>}
    </div>
  );
}

function SideBox({ side, on }: { side: Side; on: boolean }) {
  const about = useNewGameText(side.about);
  return (
    <div className={`astra-side ${on ? "on" : ""}`}>
      <span className="astra-side-name">{useNewGameText(side.name)}</span>
      {about !== "" && <span className="astra-side-about">{about}</span>}
    </div>
  );
}
