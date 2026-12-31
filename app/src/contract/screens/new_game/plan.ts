import { useEffect, useState } from "react";
import { send, useSetting } from "../../game";
import { type Shuffle, stepTo, useShuffle } from "./shuffle";

/**
 * What the player chose of the randomizer beside the rules. The game asks for the rules first and only then opens
 * the randomizer, so a page that has both keeps the second part until then.
 */
export interface Plan {
  shuffle: Shuffle;
  /** Whether the player still has a seed or a code to write. */
  seed: boolean;
}

let kept: Plan | null = null;

export function keepPlan(plan: Plan | null): void {
  kept = plan;
}

/** Enough for the game to take an order. Without an answer the page is the player's again. */
const PATIENCE_MS = 1500;

/** Gives the game the plan that was kept, and starts when there is no seed to write. Whether it is at it. */
export function useKeptPlan(): boolean {
  const [plan, setPlan] = useState(kept);
  const now = useShuffle();
  const revision = useSetting("new_game_randomizer.revision");
  const step = plan && stepTo(now, plan.shuffle);
  useEffect(() => {
    kept = null;
  }, []);
  useEffect(() => {
    if (!plan) return undefined;
    if (step === null && plan.seed) {
      setPlan(null);
      return undefined;
    }
    send("new_game_randomizer", step ?? "start");
    const waited = setTimeout(() => setPlan(null), PATIENCE_MS);
    return () => clearTimeout(waited);
  }, [plan, step, revision]);
  return plan !== null;
}
