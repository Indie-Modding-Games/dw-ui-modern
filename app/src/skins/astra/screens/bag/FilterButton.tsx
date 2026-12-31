import type { KindFilter } from "../../../../contract/screens/partner_menu";
import { useText } from "../../../../contract/text";
import { Key } from "../../../../parts/Prompt";

/** One button that goes round the kinds in the bag, with a mark for each. */
export function FilterButton({ filter }: { filter: KindFilter }) {
  const { kinds, kind, name, on, next } = filter;
  return (
    <button className={`astra-bag-filter ${on ? "on" : ""}`} tabIndex={-1} onClick={next}>
      <Key action="extra" />
      <span className="astra-bag-kind">{useText(name)}</span>
      {kinds.map((each) => (
        <div key={each} className={`astra-bag-mark ${each === kind ? "on" : ""}`} />
      ))}
    </button>
  );
}
