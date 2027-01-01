import { useState } from "react";
import { cue, useStep } from "../../game";

/** Which of some tabs is shown and how to pick another; the tab steps turn them while `turns`. */
export function useTab(tabs: readonly string[], turns: boolean): [string, (tab: string) => void] {
  const [tab, setTab] = useState(tabs[0]!);
  useStep((step) => {
    if (!turns || (step !== "tab_previous" && step !== "tab_next")) return;
    const at = tabs.indexOf(tab) + (step === "tab_next" ? 1 : -1);
    setTab(tabs[(at + tabs.length) % tabs.length]!);
    cue("move");
  });
  return [tab, setTab];
}
