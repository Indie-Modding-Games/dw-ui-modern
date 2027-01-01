import { usePlaces } from "../../../../contract/places";
import { useText } from "../../../../contract/text";
import { FitText } from "../../../../parts/FitText";
import { BoostedNumber } from "../../../../screens/partner/tech/BoostedNumber";
import { type Technique, techniqueAt } from "../../../../screens/partner/tech/use-techniques";
import { usePartnerText } from "./texts";

const PLACES = [0, 1, 2] as const;
const FINAL = 4;
const NAME_ROOM = 186;
const LETTERS = 23;

/** The three techniques that the partner fights with, and its final one. */
export function Equipped() {
  const equipped = usePlaces("partner.technique.<n>.<id>");
  const final = useText("partner_menu.tech.final");
  return (
    <div className="astra-equipped">
      {PLACES.map((place) => (
        <Row key={place} mark={`${place + 1}`} technique={techniqueAt(equipped, place)} />
      ))}
      <Row mark={final} technique={techniqueAt(equipped, FINAL)} look="final" />
    </div>
  );
}

interface RowProps {
  mark: string;
  technique: Technique | null;
  look?: string;
}

function Row({ mark, technique, look = "" }: RowProps) {
  const name = useText(technique?.name ?? "");
  const empty = usePartnerText("empty", "");
  return (
    <div className={`astra-equipped-row ${look} ${technique ? "" : "empty"}`}>
      <span className="astra-equipped-mark">{mark}</span>
      <div className="astra-equipped-name">
        <FitText text={technique ? name : empty || "–"} room={NAME_ROOM} size={LETTERS} />
      </div>
      {technique && (
        <BoostedNumber look="power" value={technique.power} boosted={technique.boosted} />
      )}
    </div>
  );
}
