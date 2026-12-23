import { useEffect } from "react";
import { tell } from "../../contract/game";

const report = (shown: boolean) => tell("report.partner_menu.portrait", { value: shown });

/** The game draws the partner's portrait only while a page shows it. */
export function usePortrait(shown: boolean): void {
  useEffect(() => {
    report(shown);
    return () => report(false);
  }, [shown]);
}
