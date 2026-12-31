import { useText } from "../../../../contract/text";
import type { Rows } from "../../../../parts/use-rows";
import type { Techniques } from "../../../../screens/partner/tech/use-techniques";
import { Condition, Stats } from "./Condition";
import { Equipped } from "./Equipped";
import { Portrait } from "./Portrait";
import { Raising } from "./Raising";

export const CHANGE = "tech-change";

interface StatusPageProps {
  techniques: Techniques;
  extras: boolean;
  rows: Rows;
}

/** The partner at a glance: who it is, how it is, and what it fights with. */
export function StatusPage({ techniques, extras, rows }: StatusPageProps) {
  return (
    <>
      <div className="astra-partner-body">
        <div className="astra-partner-box who">
          <Portrait />
        </div>
        <div className="astra-partner-box how">
          <Condition extras={extras} />
          <Stats />
          <Raising extras={extras} />
        </div>
      </div>
      <div className="astra-partner-box fights">
        <div className="astra-partner-title">
          <span>{useText("partner_menu.tech.set")}</span>
          <button className="astra-partner-change" {...rows.row(CHANGE)} onClick={techniques.start}>
            {useText("partner_menu.tech.change")}
          </button>
        </div>
        <Equipped />
      </div>
    </>
  );
}
