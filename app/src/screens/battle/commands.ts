import type { Answer } from "../../contract/names";

export type Command = Answer<"battle.commands">[number];

export const FLEE = 1;
export const CHANGE_TARGET = 7;
export const FINISHER = 12;

/** The stances in the order of the cross: above, left, right and at the foot. */
const STANCES = [2, 4, 5, 6];
/** The techniques, the first one last as the game lists them. */
const TECHNIQUES = [8, 9, 10, 11];

export const isTechnique = ({ command }: Command): boolean => TECHNIQUES.includes(command);

/** The key that gives a command at once. */
export const QUICK_KEYS: Readonly<Record<number, string>> = {
  2: "battle_stance_aggressive",
  4: "battle_stance_hold",
  5: "battle_stance_distance",
  6: "battle_stance_defend",
  [CHANGE_TARGET]: "battle_target",
  8: "battle_slot_1",
  9: "battle_slot_2",
  10: "battle_slot_3",
  11: "battle_slot_4",
};

export const isStance = ({ command }: Command): boolean => STANCES.includes(command);

/** The stances as they stand from left to right; the two in the middle, from above. */
const OPENING_WALK = [4, 2, 6, 5];

export const openingWalk = (commands: readonly Command[]): string[] =>
  OPENING_WALK.filter((id) => commands.some(({ command }) => command === id)).map(String);

/** The bar of a battle of orders, from the left; the finisher has its own gauge. */
export function groupsOf(commands: readonly Command[]) {
  const stances = STANCES.flatMap((id) => commands.filter(({ command }) => command === id));
  const techniques = commands.filter(({ command }) => TECHNIQUES.includes(command)).reverse();
  const grouped = new Set([...STANCES, ...TECHNIQUES, FLEE, FINISHER]);
  const others = commands.filter(({ command }) => !grouped.has(command));
  const flee = commands.find(({ command }) => command === FLEE);
  return { stances, others, techniques, flee };
}
