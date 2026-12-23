import { useNumber } from "./market";
import { useShopText } from "./MarketParts";

export interface Stock {
  size: number;
  left: number;
  /** How many come tomorrow. */
  coming: number;
  leftText: string;
  moreText: string;
}

/** The packs the shop has today, or null when it never runs out. */
export function useStock(): Stock | null {
  const size = useNumber("shelf.size");
  const left = useNumber("shelf.left");
  const coming = Math.min(useNumber("shelf.per_day"), size - left);
  const leftText = useShopText("shelf.left", { count: left, size });
  const moreText = useShopText(coming > 0 ? "shelf.more" : "shelf.full", { count: coming });
  return size > 0 ? { size, left, coming, leftText, moreText } : null;
}
