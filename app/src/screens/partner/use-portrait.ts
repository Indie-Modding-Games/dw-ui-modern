import { command } from "@adoriona/orion-host";
import { useEffect } from "react";

const report = (shown: boolean) => void command("report.partner_menu.portrait", { value: shown });

/** The game draws the partner's portrait only while a page shows it. */
export function usePortrait(shown: boolean): void {
  useEffect(() => {
    report(shown);
    return () => report(false);
  }, [shown]);
}
