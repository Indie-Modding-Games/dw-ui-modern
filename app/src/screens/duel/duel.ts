import { send, useSetting } from "../../contract/game";
import type { SettingName, SettingValue } from "../../contract/names";
import { type PlacedName, type Places, usePlaces } from "../../contract/places";

type DuelName = SettingName extends infer Name
  ? Name extends `card_duel.${infer Rest}`
    ? Rest
    : never
  : never;
type Named<Value> = {
  [Rest in DuelName]: NonNullable<SettingValue<`card_duel.${Rest}` & SettingName>> extends Value
    ? Rest
    : never;
}[DuelName];
export type Placed = PlacedName extends infer Name
  ? Name extends `card_duel.${infer Rest}`
    ? Rest
    : never
  : never;

export const useNumber = (name: Named<number>): number =>
  (useSetting(`card_duel.${name}` as SettingName) as number | null | undefined) ?? 0;
export const useWord = (name: Named<string>): string =>
  (useSetting(`card_duel.${name}` as SettingName) as string | null | undefined) ?? "";
export const useDuelPlaces = (name: Placed): Places => usePlaces(`card_duel.${name}` as PlacedName);

export const press = (action: string): void => send("card_duel_action", action);
/** What a click on a part of the table does. */
export const pressing = (action: string) => () => press(action);

export type Who = "you" | "rival";
/** The number the game gives each side. */
export const SIDE: Readonly<Record<Who, number>> = { you: 0, rival: 1 };

export const STAGES = ["prepare", "evolve", "battle"] as const;
export type StageName = (typeof STAGES)[number];

export const countTo = (count: number): number[] => Array.from({ length: count }, (_, at) => at);
