import { useSetting } from "../../../../contract/game";
import { usePlaces } from "../../../../contract/places";
import { useText } from "../../../../contract/text";

/** What the partner carries from the forms of its life. */
export function TraitsPage() {
  const count = useSetting("partner.trait.count") ?? 0;
  const names = usePlaces("partner.trait.<n>.name");
  const abouts = usePlaces("partner.trait.<n>.description");
  const species = usePlaces("partner.trait.<n>.species");
  const empty = useText("partner_menu.traits.empty");
  return (
    <div className="astra-partner-box traits">
      {count === 0 && <span className="astra-trait-text">{empty}</span>}
      {Array.from({ length: count }, (_, at) => `${at}`).map((at) => (
        <Trait key={at} name={names.text(at)} about={abouts.text(at)} species={species.text(at)} />
      ))}
    </div>
  );
}

function Trait({ name, about, species: from }: { name: string; about: string; species: string }) {
  const species = useText(from);
  const fromText = useText("partner_menu.traits.from", { species });
  return (
    <div className="astra-trait">
      <div className="astra-trait-head">
        <span className="astra-trait-name">{useText(name)}</span>
        {species !== "" && <span className="astra-trait-from">{fromText}</span>}
      </div>
      <span className="astra-trait-text">{useText(about)}</span>
    </div>
  );
}
