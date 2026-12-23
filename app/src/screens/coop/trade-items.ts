import { usePlaces } from "../../contract/places";

export interface TradeItem {
  id: string;
  nameKey: string;
  count: number;
  color: number;
  icon: string;
  iconRect: string;
}

export interface BagItem extends TradeItem {
  offered: boolean;
  tradeable: boolean;
}

/** What a side gives, or the bag it takes it from. */
function useItems(list: "bag" | "own" | "their"): TradeItem[] {
  const ids = usePlaces(`coop_trade.${list}.<n>.id`);
  const names = usePlaces(`coop_trade.${list}.<n>.name_key`);
  const counts = usePlaces(`coop_trade.${list}.<n>.count`);
  const colors = usePlaces(`coop_trade.${list}.<n>.item_color`);
  const icons = usePlaces(`coop_trade.${list}.<n>.icon`);
  const rects = usePlaces(`coop_trade.${list}.<n>.icon_rect`);
  return Array.from({ length: ids.rows }, (_, at) => ({
    id: ids.text(`${at}`),
    nameKey: names.text(`${at}`),
    count: counts.number(`${at}`),
    color: colors.number(`${at}`),
    icon: icons.text(`${at}`),
    iconRect: rects.text(`${at}`),
  }));
}

export function useOffer(side: "own" | "their", count: number): TradeItem[] {
  return useItems(side).slice(0, count);
}

export function useBag(count: number): BagItem[] {
  const offered = usePlaces("coop_trade.bag.<n>.offered");
  const tradeable = usePlaces("coop_trade.bag.<n>.tradeable");
  return useItems("bag")
    .slice(0, count)
    .map((item, at) => ({
      ...item,
      offered: offered.number(`${at}`) > 0,
      tradeable: tradeable.on(`${at}`),
    }));
}
