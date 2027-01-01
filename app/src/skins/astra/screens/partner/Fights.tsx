import type { ReactNode } from "react";
import { useText } from "../../../../contract/text";
import { Equipped } from "./Equipped";

/** What the partner fights with. It stays where it is while the techniques are changed over it. */
export function Fights({ children }: { children: ReactNode }) {
  return (
    <div className="astra-partner-box fights">
      <div className="astra-partner-title">
        <span>{useText("partner_menu.tech.set")}</span>
        {children}
      </div>
      <Equipped />
    </div>
  );
}
