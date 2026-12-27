import { send, useSetting } from "../../contract/game";
import type { SettingName, SettingValue } from "../../contract/names";
import { useKept } from "../../contract/kept";
import { type PlacedName, type Places, usePlaces } from "../../contract/places";

type Named<Value> = {
  [Name in SettingName]: Name extends `card_market.${infer Rest}`
    ? NonNullable<SettingValue<Name>> extends Value
      ? Rest
      : never
    : never;
}[SettingName];
type Placed = PlacedName extends infer Name
  ? Name extends `card_market.${infer Rest}`
    ? Rest
    : never
  : never;

export const useNumber = (name: Named<number>): number =>
  (useSetting(`card_market.${name}`) as number | null | undefined) ?? 0;
export const useWord = (name: Named<string>): string =>
  (useSetting(`card_market.${name}`) as string | null | undefined) ?? "";
export const useFlag = (name: Named<boolean>): boolean =>
  (useSetting(`card_market.${name}`) as boolean | null | undefined) ?? false;
export const useMarketPlaces = (name: Placed): Places =>
  usePlaces(`card_market.${name}` as PlacedName);

export const press = (action: string): void => send("card_market_action", action);

/** From the most common to the scarcest. */
export const RARITIES = [0, 1, 2, 3] as const;
export type Rarity = (typeof RARITIES)[number];
export const SCARCE: Rarity = 2;
export const SCARCEST: Rarity = 3;
export type Odds = readonly number[];

export const countTo = (count: number): number[] => Array.from({ length: count }, (_, at) => at);
export const shareOf = (part: number, whole: number): number =>
  whole > 0 ? Math.max(0, Math.min(1, part / whole)) * 100 : 0;
/** "12 500". */
export const spaced = (value: number): string => String(value).replace(/\B(?=(\d{3})+$)/g, " ");

export interface Pack {
  id: string;
  price: number;
  /** Won and not opened. */
  free: number;
  owned: number;
  total: number;
}

export function usePacks(): Pack[] {
  const ids = useMarketPlaces("pack.<n>.id");
  const prices = useMarketPlaces("pack.<n>.price");
  const free = useMarketPlaces("pack.<n>.free");
  const owned = useMarketPlaces("pack.<n>.owned");
  const total = useMarketPlaces("pack.<n>.total");
  const packs = countTo(useNumber("pack.count")).map((slot) => ({
    id: ids.text(`${slot}`),
    price: prices.number(`${slot}`),
    free: free.number(`${slot}`),
    owned: owned.number(`${slot}`),
    total: total.number(`${slot}`),
  }));
  return useKept(packs);
}

const NO_PACK: Pack = { id: "", price: 0, free: 0, owned: 0, total: 0 };

export function useChosenPack(): Pack {
  const packs = usePacks();
  return packs[useNumber("pack.cursor")] ?? NO_PACK;
}

/** The odds of a pack's last card and its number; the ones of any card, without a number, when all are alike. */
export function useLastOdds(): { odds: Odds; last: number | null } {
  const last = useMarketPlaces("last.<n>");
  const first = useMarketPlaces("slot.<n>.chance.<n>");
  const size = useNumber("size");
  const odds = RARITIES.map((rarity) => last.number(`${rarity}`));
  if (odds.some((chance) => chance > 0)) return { odds, last: size };
  return { odds: RARITIES.map((rarity) => first.number(`0.${rarity}`)), last: null };
}

export interface CardGroup {
  first: number;
  last: number;
  odds: Odds;
}

/** The cards of a pack before the last one; the ones with the same odds go together. */
export function useCardGroups(): CardGroup[] {
  const counts = useMarketPlaces("slot.<n>.count");
  const chances = useMarketPlaces("slot.<n>.chance.<n>");
  const groups: CardGroup[] = [];
  let first = 1;
  for (const slot of countTo(useNumber("slot.count"))) {
    const count = counts.number(`${slot}`);
    const odds = RARITIES.map((rarity) => chances.number(`${slot}.${rarity}`));
    const before = groups.at(-1);
    if (before && odds.every((chance, rarity) => chance === before.odds[rarity])) {
      before.last = first + count - 1;
    } else {
      groups.push({ first, last: first + count - 1, odds });
    }
    first += count;
  }
  return groups;
}

/** The chance of the best card after so many packs without one, in percent. */
export function useBestChance(): (without: number) => number {
  const from = useNumber("luck.ss_from");
  const at = useNumber("luck.ss_at");
  const base = useNumber("luck.ss_base");
  const step = useNumber("luck.ss_step");
  return (without) => {
    if (at > 0 && without + 1 >= at) return 100;
    const rises = from > 0 ? Math.max(0, without + 2 - from) : 0;
    return Math.min(100, base + rises * step);
  };
}

/** The views the tabs at the top turn to. */
export const TABS = ["buy", "sell", "album"] as const;
export type MarketTab = (typeof TABS)[number];
export const isTab = (view: string): view is MarketTab =>
  (TABS as readonly string[]).includes(view);
