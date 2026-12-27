import * as ease from "../../../parts/motion/ease";
import type { Pose } from "../../../parts/motion/poses";
import type { MarketCardProps } from "../MarketCard";
import { shop, turningOf } from "./shop";

const CARD_SHAPE = 1.36;
export const FADE = 0.16;

export type Spot = Pick<MarketCardProps, "left" | "top" | "width" | "turn">;

export const middleOf = ({ left, top, width }: Spot): readonly [number, number] => [
  left + width / 2,
  top + (width * CARD_SHAPE) / 2,
];

/** The pose that draws a card's place with its middle at another point, as wide as `width`. */
export function over(spot: Spot, [x, y]: readonly [number, number], width: number): Partial<Pose> {
  const [ownX, ownY] = middleOf(spot);
  return { x: x - ownX, y: y - ownY, scale: width / spot.width };
}

export const overSpot = (spot: Spot, before: Spot): Partial<Pose> => ({
  ...over(spot, middleOf(before), before.width),
  angle: before.turn ?? 0,
});

interface Coming {
  seconds: number;
  at?: number;
  curve?: ease.Ease;
  /** How it lies in its own place. */
  lean?: number;
}

/** From a pose to the thing's own place. */
export function come(id: string, from: Partial<Pose>, how: Coming): void {
  const { seconds, at = 0, curve = ease.out, lean = 0 } = how;
  const home = { x: 0, y: 0, angle: lean, scale: 1, turn: 0, opacity: 1 };
  shop.poses.walk(id, { from: { angle: lean, ...from }, at }, [{ seconds, ease: curve, ...home }]);
}

export const fadeIn = (id: string, at = 0, from: Partial<Pose> = { y: 8, opacity: 0 }) =>
  shop.poses.enter(id, FADE, from, at);

/** Until the middle of its turn the card shows its back. */
export function showBack(id: string, back: string, until: number): void {
  shop.held.set(turningOf(id), back);
  shop.timeline.add({
    key: turningOf(id),
    seconds: until,
    done: () => shop.held.set(turningOf(id), undefined),
  });
}
