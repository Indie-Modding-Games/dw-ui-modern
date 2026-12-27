import { useState } from "react";

/** How to play, page by page. */
export const GUIDE_PAGES = [
  "goal",
  "table",
  "card",
  "turn",
  "evolve",
  "attack",
  "support",
  "end",
] as const;
export type GuidePage = (typeof GUIDE_PAGES)[number];

const STEPS: Readonly<Record<string, number>> = { up: -1, left: -1, down: 1, right: 1, confirm: 1 };

export interface Guide {
  page: number;
  turn: (page: number) => void;
  /** Takes a step of the player's: all but the one that closes it. */
  takes: (step: string) => boolean;
}

/** The page that is open; it starts over each time the guide comes. */
export function useGuide(open: boolean): Guide {
  const [page, setPage] = useState(0);
  const [wasOpen, setWasOpen] = useState(open);
  if (wasOpen !== open) {
    setWasOpen(open);
    setPage(0);
  }
  const turn = (to: number) => setPage((to + GUIDE_PAGES.length) % GUIDE_PAGES.length);
  return {
    page,
    turn,
    takes(step) {
      if (!open || step === "cancel" || step === "menu") return false;
      turn(page + (STEPS[step] ?? 0));
      return true;
    },
  };
}
