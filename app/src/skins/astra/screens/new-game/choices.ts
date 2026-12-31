import type { Words } from "../../../../contract/own-text";
import type { Rules } from "../../../../contract/screens/new_game/ruleset";
import {
  CHAOS,
  LEARN,
  NOTHING,
  presetOf,
  type Shuffle,
  type Shuffled,
} from "../../../../contract/screens/new_game/shuffle";

/** A way that something can be, and what it means to play with it. */
export interface Side {
  name: Words;
  about: Words;
}

/** Something to choose of a new game. */
export interface Choice {
  id: string;
  label: Words;
  sides: readonly Side[];
  /** The side it is on now. */
  at: number;
  /** Why it cannot be chosen yet. */
  needs?: Words;
  turn: (by: number) => void;
}

const RULES = "new_game_rules";
const RANDOM = "new_game_randomizer";
const YES = "common.yes";
const NO = "common.no";
const NONE = "";

const words = (own: string, game: string): Words => ({ own, game });

/** The two sides of what is on or off; `about` are the game's words for each, "" for none. */
const twoSides = (id: string, off: string, on: string): readonly Side[] => [
  { name: words(`${id}.off`, NO), about: words(`${id}.off.about`, off) },
  { name: words(`${id}.on`, YES), about: words(`${id}.on.about`, on) },
];

interface Offered {
  all: boolean;
  mega: boolean;
}

export function ruleChoices(
  rules: Rules,
  offered: Offered,
  set: (rules: Rules) => void,
): readonly Choice[] {
  const all: Choice = {
    id: "all",
    label: words("all", `${RULES}.all`),
    sides: twoSides("all", `${RULES}.all_off`, `${RULES}.all_on`),
    at: Number(rules.all),
    turn: () => set({ ...rules, all: !rules.all }),
  };
  const hidden: Choice = {
    id: "hidden",
    label: words("hidden", `${RULES}.hidden`),
    sides: twoSides("hidden", `${RULES}.hidden_off`, `${RULES}.hidden_on`),
    at: Number(rules.hidden),
    turn: () => set({ ...rules, hidden: !rules.hidden, mega: false }),
  };
  const mega: Choice = {
    id: "mega",
    label: words("mega", `${RULES}.mega`),
    sides: twoSides("mega", NONE, `${RULES}.mega_about`),
    at: Number(rules.mega),
    ...(rules.hidden ? {} : { needs: words("mega.needs", NONE) }),
    turn: () => rules.hidden && set({ ...rules, mega: !rules.mega }),
  };
  return [...(offered.all ? [all] : []), hidden, ...(offered.mega ? [mega] : [])];
}

const PRESETS = ["off", "custom", "chaos"] as const;

function presetChoice(shuffle: Shuffle, set: (shuffle: Shuffle) => void): Choice {
  const preset = presetOf(shuffle);
  const side = (id: string, name: string, about: string): Side => ({
    name: words(`preset.${id}`, name),
    about: words(`preset.${id}.about`, about),
  });
  return {
    id: "preset",
    label: words("preset", `${RANDOM}.title`),
    sides: [
      side("off", `${RANDOM}.preset_off`, `${RANDOM}.about_preset_off`),
      side("custom", "pause_menu.graphics_preset.custom", `${RANDOM}.custom_note`),
      side("chaos", `${RANDOM}.preset_chaos`, `${RANDOM}.about_preset_chaos`),
    ],
    at: PRESETS.indexOf(preset),
    // The player gets to the middle one by choosing a row.
    turn: (by) => set(preset === "chaos" || (preset === "custom" && by < 0) ? NOTHING : CHAOS),
  };
}

function learnChoice(shuffle: Shuffle, set: (shuffle: Shuffle) => void): Choice {
  const at = Math.max(0, (LEARN as readonly string[]).indexOf(shuffle.learn));
  return {
    id: "learn",
    label: words("learn", `${RANDOM}.learn`),
    sides: LEARN.map((chance) => ({
      name: words(
        chance === LEARN[0] ? "learn.off" : `learn.${chance}`,
        `${RANDOM}.learn_${chance}`,
      ),
      about: words(
        chance === LEARN[0] ? "learn.off.about" : "learn.on.about",
        `${RANDOM}.about_learn`,
      ),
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
    label: words(id, `${RANDOM}.${id}`),
    sides: twoSides(id, NONE, `${RANDOM}.about_${id}`),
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

export const seedChoice = (writes: boolean, set: (writes: boolean) => void): Choice => ({
  id: "seed",
  label: words("seed", `${RANDOM}.seed`),
  sides: [
    {
      name: words("seed.off", `${RANDOM}.reseed`),
      about: words("seed.off.about", `${RANDOM}.about_reseed`),
    },
    {
      name: words("seed.on", `${RANDOM}.paste`),
      about: words("seed.on.about", `${RANDOM}.about_paste`),
    },
  ],
  at: Number(writes),
  turn: () => set(!writes),
});

export const RULES_TITLE = words("section.rules", `${RULES}.title`);
export const SHUFFLE_TITLE = words("section.shuffle", `${RANDOM}.title`);
export const SEED_TITLE = words("section.seed", `${RANDOM}.seed`);
