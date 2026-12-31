/** What the page of the rules lets the player choose of a new game. */
export interface Rules {
  /** Every species as a partner. */
  all: boolean;
  /** What the disc has and the original does not give. */
  hidden: boolean;
  /** The stage after Ultimate, which comes with the hidden content. */
  mega: boolean;
}

export const FIRST_RULES: Rules = { all: true, hidden: false, mega: false };

/** The name of the game's rules that have what is chosen. */
export function rulesetOf({ all, hidden, mega }: Rules): string {
  const base = hidden ? (mega ? "oculto_mega" : "oculto") : "";
  if (!all) return base || "original";
  return base ? `todas_${base}` : "todas";
}
