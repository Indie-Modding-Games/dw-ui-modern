import { send, useSetting } from "../../contract/game";
import type { SettingName, SettingValue } from "../../contract/names";
import { type PlacedName, type Places, usePlaces } from "../../contract/places";
import { type TextValues, useText } from "../../contract/text";
import { useCardName } from "../../parts/cards/card-texts";

type Named<Value> = {
  [Name in SettingName]: Name extends `card_deck.${infer Rest}`
    ? NonNullable<SettingValue<Name>> extends Value
      ? Rest
      : never
    : never;
}[SettingName];
type Placed = PlacedName extends infer Name
  ? Name extends `card_deck.${infer Rest}`
    ? Rest
    : never
  : never;

export const useNumber = (name: Named<number>): number =>
  (useSetting(`card_deck.${name}`) as number | null | undefined) ?? 0;
export const useWord = (name: Named<string>): string =>
  (useSetting(`card_deck.${name}`) as string | null | undefined) ?? "";
export const useFlag = (name: Named<boolean>): boolean =>
  (useSetting(`card_deck.${name}`) as boolean | null | undefined) ?? false;
export const useDeckPlaces = (name: Placed): Places => usePlaces(`card_deck.${name}` as PlacedName);

export const press = (action: string): void => send("card_deck_action", action);

/** Whether what the game says is open is a window at all. */
export const isOpen = (dialog: string): boolean => dialog !== "" && dialog !== "none";

/** A text of the deck builder, "" for no key. */
export const useDeckText = (key: string, values?: TextValues): string =>
  useText(key === "" ? "" : `card_deck.${key}`, values);

/** The places of the types of the cards, and of their levels from the first to the armors. */
export const TYPES = [0, 1, 2, 3, 4] as const;
export const LEVELS = [0, 2, 3, 1] as const;

export const countTo = (count: number): number[] => Array.from({ length: count }, (_, at) => at);

/** The name of a deck, or what it is called without one. */
export function useDeckName(deck: number): string {
  const name = useDeckPlaces("deck.<n>.name").text(`${deck}`);
  const without = useDeckText("number", { number: deck + 1 });
  return name || without;
}

export const useNameOf = (card: number): string => useCardName(card, "");
