import { useSetting } from "../../contract/game";
import { usePlaces } from "../../contract/places";
import { useText } from "../../contract/text";
import "../../styles/partner-traits.css";

interface TraitProps {
  id: string;
  name: string;
  description: string;
  species: string;
}

function Trait({ id, name, description, species }: TraitProps) {
  const from = useText(species);
  const fromText = useText("partner_menu.traits.from", { species: from });
  return (
    <div className="trait">
      <div className="trait-head">
        <span className="trait-name">{useText(name) || id}</span>
        {from !== "" && <span className="trait-from">{fromText}</span>}
      </div>
      <span className="trait-text">{useText(description)}</span>
    </div>
  );
}

export function TraitsPage() {
  const count = useSetting("partner.trait.count") ?? 0;
  const ids = usePlaces("partner.trait.<n>.id");
  const names = usePlaces("partner.trait.<n>.name");
  const descriptions = usePlaces("partner.trait.<n>.description");
  const species = usePlaces("partner.trait.<n>.species");
  const empty = useText("partner_menu.traits.empty");
  return (
    <>
      <div className="traits-heading">{useText("partner_menu.traits.heading")}</div>
      {count === 0 && <span className="no-traits">{empty}</span>}
      {Array.from({ length: count }, (_, row) => (
        <Trait
          key={row}
          id={ids.text(`${row}`)}
          name={names.text(`${row}`)}
          description={descriptions.text(`${row}`)}
          species={species.text(`${row}`)}
        />
      ))}
    </>
  );
}
