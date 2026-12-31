import { useEffect, useState } from "react";
import { send, useSetting } from "../../game";
import type { Rules } from "./ruleset";
import { type Shuffle, stepTo, useShuffle } from "./shuffle";

/**
 * What the player chose of a new game. The game asks for it in two turns, the rules and then the randomizer, and
 * takes the second only once it has the first: this is kept from one to the other, so that a screen asks it at once.
 */
export interface Plan {
  rules: Rules;
  shuffle: Shuffle;
  /** What follows: the game, or a seed to write or to paste. */
  next: "start" | "edit" | "paste";
}

let kept: Plan | null = null;

export function keepPlan(plan: Plan | null): void {
  kept = plan;
}

/** Enough for the game to take an order. Without an answer the page is the player's again. */
const PATIENCE_MS = 1500;

interface KeptPlan {
  plan: Plan | null;
  /** Whether the game is still being given what was chosen. */
  giving: boolean;
}

/** Gives the game what was chosen before it asked for it, and what follows. */
export function useKeptPlan(): KeptPlan {
  const [plan] = useState(kept);
  const [giving, setGiving] = useState(plan !== null);
  const now = useShuffle();
  const revision = useSetting("new_game_randomizer.revision");
  const step = plan && stepTo(now, plan.shuffle);
  useEffect(() => {
    kept = null;
  }, []);
  useEffect(() => {
    if (!plan || !giving) return undefined;
    send("new_game_randomizer", step ?? plan.next);
    if (step === null && plan.next !== "start") {
      setGiving(false);
      return undefined;
    }
    const waited = setTimeout(() => setGiving(false), PATIENCE_MS);
    return () => clearTimeout(waited);
  }, [giving, step, revision]);
  return { plan, giving };
}
