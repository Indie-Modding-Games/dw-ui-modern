import * as ease from "../../../parts/motion/ease";
import type { CardSound } from "../../../parts/motion/mover";
import { isStill } from "../../../parts/motion/timeline";
import type { MarketCardProps } from "../MarketCard";
import { come, FADE, fadeIn } from "./moves";
import { DROP, layOpened, OPENING, type ShopView, turnCards } from "./opening-motion";
import { AWAY, awayId, cardId, drawn, MONEY, NOTE, PANEL, shop, TABS_ID } from "./shop";

const ROW = { seconds: 0.22, apart: 0.02, most: 0.35 };
const AWAY_LASTS = { seconds: 0.26, apart: 0.03, most: 0.12 };
const GONE = 0.24;

/** The views without the player's money, and the ones with the tabs. */
export const BARE: readonly string[] = ["opening", "complete"];
const TABBED: readonly string[] = ["buy", "sell", "album"];
/** The views that let the map be seen. */
const OPEN: readonly string[] = ["opening", "opened", "haul"];

const NOTHING: ShopView = {
  view: "",
  stage: "",
  pack: 0,
  note: "",
  cursor: "",
  chosen: 0,
  back: "",
  cards: new Map(),
};

let last: ShopView = NOTHING;

export type Told = Omit<ShopView, "cards">;

const listOf = ({ cards }: ShopView): string =>
  [...cards].map(([slot, { card }]) => `${slot}:${card.id}`).join(" ");

/** The cards that were there and have no place in the new drawing. */
function sendAway(old: ShopView, now: ShopView): void {
  const cards = [...old.cards].filter(([slot]) => !now.cards.has(slot));
  if (cards.length === 0) return;
  const apart = Math.min(AWAY_LASTS.apart, AWAY_LASTS.most / Math.max(1, old.cards.size));
  shop.held.set(
    AWAY,
    cards.map(([, props]) => props),
  );
  const down = { seconds: AWAY_LASTS.seconds, ease: ease.both, y: DROP, opacity: 0 };
  cards.forEach(([slot, { turn = 0 }], place) =>
    shop.poses.walk(awayId(slot), { at: place * apart, from: { angle: turn }, keep: true }, [down]),
  );
  shop.timeline.add({
    key: AWAY,
    seconds: AWAY_LASTS.seconds + cards.length * apart,
    done: () => {
      shop.held.set(AWAY, undefined);
      for (const [slot] of cards) shop.poses.clear(awayId(slot));
    },
  });
}

/** The money and the tabs, which some views have. */
function changeFrame(old: ShopView, now: ShopView): void {
  if (old.view === "") return;
  const frame = [
    { id: MONEY, isThere: ({ view }: ShopView) => !BARE.includes(view) },
    { id: TABS_ID, isThere: ({ view }: ShopView) => TABBED.includes(view) },
  ];
  for (const { id, isThere } of frame) {
    if (isThere(old) && !isThere(now)) shop.leave(id, GONE);
    else if (!isThere(old) && isThere(now)) fadeIn(id, 0, { opacity: 0 });
  }
}

function deal(now: ShopView, sound: CardSound): void {
  const apart = Math.min(ROW.apart, ROW.most / Math.max(1, now.cards.size));
  for (const [slot, { turn }] of now.cards) {
    const at = slot * apart;
    come(cardId(slot), { y: 12, opacity: 0 }, { seconds: ROW.seconds, at, lean: turn });
  }
  if (now.cards.size > 0) shop.play(sound);
}

function changeView(old: ShopView, now: ShopView): void {
  changeFrame(old, now);
  if (OPEN.includes(old.view) && now.view !== "haul") sendAway(old, now);
  if (now.view === "opening") {
    OPENING[now.stage]?.(old, now);
    return;
  }
  // From one page to the next the map behind must not show through.
  const paged = old.view !== "" && !OPEN.includes(old.view) && !OPEN.includes(now.view);
  shop.poses.enter(PANEL, FADE, paged ? { y: 10, opacity: 0.75 } : { opacity: 0 });
  if (now.view === "opened") {
    layOpened(old, now);
  } else if (now.view === "card") {
    come(cardId(0), { scale: 0.86, opacity: 0 }, { seconds: GONE });
    shop.play("look_open");
  } else if (old.view === "card") {
    shop.play("look_close");
  } else {
    deal(now, now.view === "haul" ? "shuffle" : "slide");
  }
}

const isSamePlace = (old: ShopView, now: ShopView): boolean =>
  now.view === old.view && now.stage === old.stage && now.pack === old.pack;

/** The shop opens. */
export function openShop(told: Told): void {
  shop.timeline.finish();
  last = NOTHING;
  if (!isStill()) shop.open();
  followShop(told);
}

/** After each drawing: plays the way there from the one before. */
export function followShop(told: Told): void {
  const old = last;
  const now = { ...told, cards: new Map<number, MarketCardProps>([...drawn].sort(bySlot)) };
  last = now;
  if (isStill()) {
    shop.timeline.finish();
    return;
  }
  const moved = now.cursor !== old.cursor;
  if (!isSamePlace(old, now)) {
    shop.timeline.finish();
    changeView(old, now);
  } else if (now.stage === "backs") {
    if (!turnCards(old, now) && moved) shop.play("tick");
  } else if (listOf(now) !== listOf(old)) {
    shop.timeline.finish();
    deal(now, "slide");
  } else if (moved) {
    shop.play("tick");
  }
  if (now.note !== "" && now.note !== old.note) fadeIn(NOTE, 0, { y: 10, opacity: 0 });
}

const bySlot = ([a]: [number, unknown], [b]: [number, unknown]): number => a - b;
