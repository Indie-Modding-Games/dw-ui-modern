import { useEffect, useRef, useState } from "react";
import { useSetting } from "../../contract/game";
import { useQuery } from "../../contract/query";
import { MOST_NEEDS } from "./bubble-looks";

const SHOWN_MS = 2500;
const GAP_MS = 500;

/** The order in which one need at a time shows. */
const ORDER = [
  "sleep",
  "tired",
  "hunger",
  "toilet",
  "injured",
  "sick",
  "low_hp",
  "low_mp",
  "scold",
] as const;

/** The needs the partner has now, in that order, and by how soon each does harm. */
function useNeeds(): { ordered: string[]; urgent: string[] } {
  const needs = useQuery("partner.needs") ?? [];
  const alerts = useQuery("partner.alerts") ?? [];
  const alerted = useSetting("care_bubbles") !== false;
  const rank = new Map<string, number>();
  for (const { id, active, urgency } of needs) {
    if (active) rank.set(id, urgency > 0 ? urgency : Infinity);
  }
  for (const { id, active } of alerted ? alerts : []) {
    if (active) rank.set(id, Infinity);
  }
  const ordered = ORDER.filter((need) => rank.has(need));
  const place = (need: string) => rank.get(need) ?? Infinity;
  const urgent = [...ordered].sort((a, b) => (place(a) === place(b) ? 0 : place(a) - place(b)));
  return { ordered, urgent: urgent.slice(0, MOST_NEEDS) };
}

/**
 * What the bubble shows and whether it is open: it opens for 2.5 seconds out of three. With the
 * needs one at a time, two of them take turns instead of leaving the gap.
 */
export function useBubble(running: boolean): { icons: string[]; open: boolean } {
  const { ordered, urgent } = useNeeds();
  const stacked = useSetting("need_bubble_stack") !== false && urgent.length > 1;
  const [turn, setTurn] = useState("");
  const [open, setOpen] = useState(true);
  const need = ordered.includes(turn) ? turn : (ordered[0] ?? "");
  const others = useRef<string[]>([]);
  others.current = stacked ? [] : ordered.filter((other) => other !== need);

  useEffect(() => {
    if (!running || need === "") return undefined;
    let timer = 0;
    const show = () => {
      setOpen(true);
      timer = setTimeout(rest, SHOWN_MS);
    };
    const rest = () => {
      const [next] = others.current;
      if (next !== undefined) {
        setTurn(next);
        return;
      }
      setOpen(false);
      timer = setTimeout(show, GAP_MS);
    };
    show();
    return () => clearTimeout(timer);
  }, [running, need]);

  return { icons: stacked ? urgent : need === "" ? [] : [need], open: open && need !== "" };
}
