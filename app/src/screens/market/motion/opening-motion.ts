import * as ease from "../../../parts/motion/ease";
import type { Pose } from "../../../parts/motion/poses";
import type { MarketCardProps } from "../MarketCard";
import { come, fadeIn, over, overSpot, showBack } from "./moves";
import {
  BADGE,
  BODY,
  cardId,
  FLASH,
  GAVE,
  labelId,
  LEANS,
  LEFT_WORDS,
  RIGHT_WORDS,
  shinyLabel,
  shop,
  STRIP,
  TEAR,
  TELLS,
  TITLE,
  TORN,
} from "./shop";

/** Where the cards come out of the torn pack. */
const MOUTH = [640, 330] as const;
/** The torn pack lies this much lower than the whole one. */
const BODY_DROP = 49.3;
const OUT = { seconds: 0.44, apart: 0.09, size: 0.7 };
export const DROP = 46;
const BEST = { seconds: 0.5, badge: 0.38 };
const LAY = { seconds: 0.34, apart: 0.06 };
const TURN = { seconds: 0.3, apart: 0.09 };
const LABELS_APART = 0.03;
const EARLY = 0.05;
const BEHIND = 180;

/** What the screen shows, as far as its movement goes. */
export interface ShopView {
  view: string;
  stage: string;
  /** Which of the packs is opened. */
  pack: number;
  note: string;
  cursor: string;
  /** The card under the cursor. */
  chosen: number;
  /** The back of the pack's cards. */
  back: string;
  cards: ReadonlyMap<number, MarketCardProps>;
}

/** Whether a card of the fan has been turned. */
export const isUp = ({ stage, cards }: ShopView, slot: number): boolean =>
  stage === "backs" && cards.get(slot)?.down === undefined;

function openSealed(): void {
  come(BODY, { y: 46, scale: 0.94, opacity: 0 }, { seconds: 0.32 });
  come(TELLS, { x: -24, opacity: 0 }, { seconds: 0.24, at: 0.1 });
  fadeIn(TEAR, 0.26, { y: 8, opacity: 0, angle: LEANS.tear });
  shop.play("slide");
}

/** The strip leaves with the way it was torn, and the pack settles without it. */
function openTorn(): void {
  come(BODY, { y: -BODY_DROP }, { seconds: 0.4, curve: ease.settle });
  come(STRIP, { x: -196, y: 34, angle: -3 }, { seconds: 0.5, lean: LEANS.strip });
  come(FLASH, { scale: 0.6, opacity: 0 }, { seconds: 0.18 });
  shop.play("draw");
  shop.play("turn", 0.1);
}

/** The torn pack goes down behind the cards that came out of it. */
function dropPack(): void {
  const down = { seconds: OUT.seconds, ease: ease.both, y: DROP, opacity: 0 };
  shop.poses.walk(BODY, {}, [down]);
  shop.poses.walk(FLASH, {}, [down]);
  shop.poses.walk(STRIP, { from: { angle: LEANS.strip } }, [down]);
  shop.leave(TORN, OUT.seconds);
}

function comeOut(now: ShopView): void {
  dropPack();
  for (const [slot, spot] of now.cards) {
    const at = slot * OUT.apart;
    const from = { ...over(spot, MOUTH, spot.width * OUT.size), angle: 0, opacity: 0 };
    come(cardId(slot), from, { seconds: OUT.seconds, at, curve: ease.settle, lean: spot.turn });
    shop.play("draw", at);
  }
  fadeIn(TITLE, 0.2);
}

/** The best card goes back to its place in the fan, and the other cards are there again. */
function backToFan(old: ShopView, now: ShopView): void {
  for (const [slot, spot] of now.cards) {
    const before = old.cards.get(slot);
    const from = before ? overSpot(spot, before) : { y: 16, opacity: 0 };
    const curve = before ? ease.both : ease.out;
    come(cardId(slot), from, { seconds: LAY.seconds, curve, lean: spot.turn });
  }
  shop.play("slide");
}

function openBacks(old: ShopView, now: ShopView): void {
  if (old.stage === "shown" && old.pack === now.pack) backToFan(old, now);
  else comeOut(now);
}

/** From where a card of the fan was seen, turning if it was face down. */
function fromFan(old: ShopView, now: ShopView, slot: number, turned: number): Partial<Pose> | null {
  const before = old.view === "opening" ? old.cards.get(slot) : undefined;
  if (!before) return null;
  const from = overSpot(now.cards.get(slot)!, before);
  if (old.stage !== "backs" || isUp(old, slot)) return from;
  showBack(cardId(slot), now.back, turned);
  return { ...from, turn: BEHIND };
}

/** The best card comes from its place in the fan to stand alone. */
function openShown(old: ShopView, now: ShopView): void {
  const { chosen } = now;
  const seen = old.stage === "backs" && now.cards.has(chosen);
  const fan = seen ? fromFan(old, now, chosen, BEST.seconds / 2) : null;
  const curve = ease.both;
  come(cardId(chosen), fan ?? { scale: 0.7, opacity: 0 }, { seconds: BEST.seconds, curve });
  const at = BEST.badge;
  come(BADGE, { scale: 1.8, opacity: 0 }, { seconds: 0.22, at, lean: LEANS.badge });
  come(LEFT_WORDS, { x: -26, opacity: 0 }, { seconds: 0.26, at });
  come(RIGHT_WORDS, { x: 26, opacity: 0 }, { seconds: 0.26, at });
  shop.play("slide");
  shop.play("win", at);
}

export const OPENING: Readonly<Record<string, (old: ShopView, now: ShopView) => void>> = {
  sealed: openSealed,
  torn: openTorn,
  backs: openBacks,
  shown: openShown,
};

/** What the pack gave is laid in a row: from where it was seen, else from under it. */
export function layOpened(old: ShopView, now: ShopView): void {
  for (const slot of now.cards.keys()) {
    const at = slot * LAY.apart;
    const fan = fromFan(old, now, slot, at + LAY.seconds / 2);
    const curve = fan ? ease.both : ease.out;
    come(cardId(slot), fan ?? { y: 40, opacity: 0 }, { seconds: LAY.seconds, at, curve });
    shop.play("place", at + LAY.seconds - EARLY);
    const reads = LAY.seconds + slot * LABELS_APART;
    fadeIn(labelId(slot), reads);
    fadeIn(labelId(shinyLabel(slot)), reads);
  }
  come(GAVE, { y: 16, opacity: 0 }, { seconds: 0.24, at: 0.1 });
}

/** Turns the cards that were face down before; whether there was any. */
export function turnCards(old: ShopView, now: ShopView): boolean {
  let at = 0;
  for (const [slot, { turn = 0 }] of now.cards) {
    if (!isUp(now, slot) || isUp(old, slot)) continue;
    const id = cardId(slot);
    const from = { turn: BEHIND, angle: turn };
    shop.poses.walk(id, { from, at }, [{ seconds: TURN.seconds, ease: ease.sway, turn: 0 }]);
    showBack(id, now.back, at + TURN.seconds / 2);
    shop.play("turn", at);
    at += TURN.apart;
  }
  return at > 0;
}
