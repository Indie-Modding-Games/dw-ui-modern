import type { Rules } from "../../contract/screens/new_game/ruleset";
import {
  CHAOS,
  LEARN,
  NOTHING,
  presetOf,
  type Shuffle,
  type Shuffled,
} from "../../contract/screens/new_game/shuffle";

/** A way that something can be, and what it means to play with it, by the keys of their texts. */
export interface Side {
  name: string;
  about: string;
}

/** Something to choose of a new game. */
export interface Choice {
  id: string;
  label: string;
  sides: readonly Side[];
  /** The side it is on now. */
  at: number;
  /** Why it cannot be chosen yet. */
  needs?: string;
  turn: (by: number) => void;
}

const RANDOM = "new_game_randomizer";

/** The key of a text that the window of a new game has of its own. */
const own = (text: string): string => `orion.new_game.${text}`;

const side = (id: string): Side => ({ name: own(id), about: own(`${id}.about`) });
/** The two sides of what is on or off. */
const twoSides = (id: string): readonly Side[] => [side(`${id}.off`), side(`${id}.on`)];

interface Offered {
  all: boolean;
  mega: boolean;
}

/** The rules to choose; without `set`, as the game already has them. */
export function ruleChoices(
  rules: Rules,
  offered: Offered,
  set?: (rules: Rules) => void,
): readonly Choice[] {
  const change = (wanted: Partial<Rules>) => () => set?.({ ...rules, ...wanted });
  const fixed = set ? {} : { needs: own("rules.fixed") };
  const all: Choice = {
    id: "all",
    label: own("all"),
    sides: twoSides("all"),
    at: Number(rules.all),
    ...fixed,
    turn: change({ all: !rules.all }),
  };
  const hidden: Choice = {
    id: "hidden",
    label: own("hidden"),
    sides: twoSides("hidden"),
    at: Number(rules.hidden),
    ...fixed,
    turn: change({ hidden: !rules.hidden, mega: false }),
  };
  const mega: Choice = {
    id: "mega",
    label: own("mega"),
    sides: twoSides("mega"),
    at: Number(rules.mega),
    ...(rules.hidden ? {} : { needs: own("mega.needs") }),
    ...fixed,
    turn: change({ mega: !rules.mega }),
  };
  return [...(offered.all ? [all] : []), hidden, ...(offered.mega ? [mega] : [])];
}

const PRESETS = ["off", "custom", "chaos"] as const;

function presetChoice(shuffle: Shuffle, set: (shuffle: Shuffle) => void): Choice {
  const preset = presetOf(shuffle);
  return {
    id: "preset",
    label: own("preset"),
    sides: PRESETS.map((id) => side(`preset.${id}`)),
    at: PRESETS.indexOf(preset),
    // The player gets to the middle one by choosing a row.
    turn: (by) => set(preset === "chaos" || (preset === "custom" && by < 0) ? NOTHING : CHAOS),
  };
}

function learnChoice(shuffle: Shuffle, set: (shuffle: Shuffle) => void): Choice {
  const at = Math.max(0, (LEARN as readonly string[]).indexOf(shuffle.learn));
  return {
    id: "learn",
    label: own("learn"),
    sides: LEARN.map((chance, each) =>
      each === 0
        ? side("learn.off")
        : { name: `${RANDOM}.learn_${chance}`, about: own("learn.on.about") },
    ),
    at,
    turn: (by) => set({ ...shuffle, learn: LEARN[(at + by + LEARN.length) % LEARN.length]! }),
  };
}

export function shuffleChoices(
  shuffle: Shuffle,
  set: (shuffle: Shuffle) => void,
): readonly Choice[] {
  const one = (id: Shuffled): Choice => ({
    id,
    label: own(id),
    sides: twoSides(id),
    at: Number(shuffle[id]),
    turn: () => set({ ...shuffle, [id]: !shuffle[id] }),
  });
  return [
    presetChoice(shuffle, set),
    one("starter"),
    one("evolutions"),
    learnChoice(shuffle, set),
    one("enemies"),
    one("items"),
    one("drops"),
  ];
}

export const RULES_TITLE = own("section.rules");
export const SHUFFLE_TITLE = own("section.shuffle");
