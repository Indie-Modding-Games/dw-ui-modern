import { useSetting } from "../../game";

export const SHUFFLED = ["starter", "evolutions", "enemies", "items", "drops"] as const;
export type Shuffled = (typeof SHUFFLED)[number];

/** The chances to learn a technique, in the order that the game turns them. */
export const LEARN = ["original", "25", "50", "75", "100"] as const;

/** What a new game leaves to chance. */
export interface Shuffle extends Readonly<Record<Shuffled, boolean>> {
  readonly learn: string;
}

const every = (on: boolean, learn: string): Shuffle => ({
  starter: on,
  evolutions: on,
  enemies: on,
  items: on,
  drops: on,
  learn,
});
export const NOTHING = every(false, LEARN[0]);
export const CHAOS = every(true, LEARN.at(-1)!);

const same = (one: Shuffle, other: Shuffle): boolean =>
  one.learn === other.learn && SHUFFLED.every((name) => one[name] === other[name]);

export type Preset = "off" | "custom" | "chaos";

export const presetOf = (shuffle: Shuffle): Preset =>
  same(shuffle, NOTHING) ? "off" : same(shuffle, CHAOS) ? "chaos" : "custom";

/** What the game has on its page of the randomizer. */
export function useShuffle(): Shuffle {
  return {
    starter: useSetting("new_game_randomizer.starter") === true,
    evolutions: useSetting("new_game_randomizer.evolutions") === true,
    enemies: useSetting("new_game_randomizer.enemies") === true,
    items: useSetting("new_game_randomizer.items") === true,
    drops: useSetting("new_game_randomizer.drops") === true,
    learn: useSetting("new_game_randomizer.learn") ?? LEARN[0],
  };
}

/** The next order that brings what the game has to what is wanted, or null once it is there. */
export function stepTo(now: Shuffle, wanted: Shuffle): string | null {
  if (same(now, wanted)) return null;
  const preset = presetOf(wanted);
  if (preset !== "custom") return `preset:${preset}`;
  const different = SHUFFLED.find((name) => now[name] !== wanted[name]);
  return different ? `toggle:${different}` : "learn";
}
