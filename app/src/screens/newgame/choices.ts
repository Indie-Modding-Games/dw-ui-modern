import type { Rules } from "../../contract/screens/new_game/ruleset";
import {
  CHAOS,
  LEARN,
  NOTHING,
  presetOf,
  type Shuffle,
  type Shuffled,
} from "../../contract/screens/new_game/shuffle";

/** A way that something can be, and what it means to play with it: the keys of their texts. */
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

const SETUP = "new_game_setup";
const RULES = "new_game_rules";
const RANDOM = "new_game_randomizer";
const ORIGINAL = "pause_menu.tag.original";
const ULTIMATE = "pause_menu.chart_level.5";

/** The two sides of what is on or off. */
const twoSides = (id: string, off = `${SETUP}.${id}.off`): readonly Side[] => [
  { name: off, about: `${SETUP}.${id}.off.about` },
  { name: `${SETUP}.${id}.on`, about: `${SETUP}.${id}.on.about` },
];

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
  const fixed = set ? {} : { needs: `${SETUP}.rules.fixed` };
  const all: Choice = {
    id: "all",
    label: `${SETUP}.all`,
    sides: twoSides("all"),
    at: Number(rules.all),
    ...fixed,
    turn: change({ all: !rules.all }),
  };
  const hidden: Choice = {
    id: "hidden",
    label: `${RULES}.hidden`,
    sides: twoSides("hidden", ORIGINAL),
    at: Number(rules.hidden),
    ...fixed,
    turn: change({ hidden: !rules.hidden, mega: false }),
  };
  const mega: Choice = {
    id: "mega",
    label: `${SETUP}.mega`,
    sides: twoSides("mega", ULTIMATE),
    at: Number(rules.mega),
    ...(rules.hidden ? {} : { needs: `${SETUP}.mega.needs` }),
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
    label: `${SETUP}.preset`,
    sides: PRESETS.map((id) => ({
      name: `${SETUP}.preset.${id}`,
      about: `${SETUP}.preset.${id}.about`,
    })),
    at: PRESETS.indexOf(preset),
    // The player gets to the middle one by choosing a row.
    turn: (by) => set(preset === "chaos" || (preset === "custom" && by < 0) ? NOTHING : CHAOS),
  };
}

function learnChoice(shuffle: Shuffle, set: (shuffle: Shuffle) => void): Choice {
  const at = Math.max(0, (LEARN as readonly string[]).indexOf(shuffle.learn));
  return {
    id: "learn",
    label: `${SETUP}.learn`,
    sides: LEARN.map((chance, each) => ({
      name: each === 0 ? ORIGINAL : `${RANDOM}.learn_${chance}`,
      about: `${SETUP}.learn.${each === 0 ? "off" : "on"}.about`,
    })),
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
    label: id === "enemies" ? `${RANDOM}.enemies` : `${SETUP}.${id}`,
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

export const RULES_TITLE = `${SETUP}.section.rules`;
export const SHUFFLE_TITLE = `${SETUP}.section.shuffle`;
