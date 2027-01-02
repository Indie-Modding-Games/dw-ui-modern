import { frameWidth } from "../../parts/orders/strip";
import type { PerSkin } from "../../skins/use-skin";
import type { Box } from "./clear-spot";

/** Where the panels of the battle stand in each skin, in dp; the marks over the fighters keep off them. */
interface HudLook {
  side: number;
  /** How high the bars of the player's partner are. */
  partner: number;
  folder: { left: number; top: number; width: number; height: number };
  enemy: { left: number; top: number; width: number; height: number };
  ally: number;
  orders: { height: number; bottom: number };
}
export const HUD_LOOKS: PerSkin<HudLook> = {
  pixel: {
    side: 30,
    partner: 100,
    folder: { left: 30, top: 72, width: 580, height: 104 },
    enemy: { left: 30, top: 172, width: 356, height: 88 },
    ally: 92,
    orders: { height: 240, bottom: 36 },
  },
  astra: {
    side: 30,
    partner: 110,
    folder: { left: 30, top: 72, width: 560, height: 82 },
    enemy: { left: 30, top: 168, width: 320, height: 56 },
    ally: 114,
    orders: { height: 196, bottom: 40 },
  },
};
const PARTNER = { top: 42, width: 312 };
const ALLIES_TOP = 192;
const STRIP = { left: 51, top: 42, height: 141 };
const PROMPTS = { side: 16, bottom: 12, height: 34 };
const ORDERS_WIDTH = 480;

/** A window this low has no room for every rival over the orders: the target stays alone, and then none does. */
const LOW = { target: 640, none: 520 };

/** The rivals of a battle the player leads that a window of this height shows. */
export const shownEnemies = <Enemy extends { targeted: boolean }>(
  enemies: readonly Enemy[],
  height: number,
): readonly Enemy[] =>
  height <= LOW.none
    ? []
    : height <= LOW.target
      ? enemies.filter(({ targeted }) => targeted)
      : enemies;

interface Shown {
  width: number;
  height: number;
  enemies: number;
  allies: number;
  /** Whether the player leads the battle from the bar at the foot. */
  led: boolean;
  /** How wide the row of key hints is. */
  hints: number;
  /** How many orders the strip has. */
  orders: number;
  look: HudLook;
}

const box = (left: number, top: number, width: number, height: number): Box => ({
  left,
  top,
  right: left + width,
  bottom: top + height,
});

export function hudBoxes({
  width,
  height,
  enemies,
  allies,
  led,
  hints,
  orders,
  look,
}: Shown): Box[] {
  const right = width - look.side - PARTNER.width;
  const boxes = [box(right, PARTNER.top, PARTNER.width, look.partner)];
  if (hints > 0) {
    const top = height - PROMPTS.bottom - PROMPTS.height;
    boxes.push(box(width - PROMPTS.side - hints, top, hints, PROMPTS.height));
  }
  if (allies > 0) boxes.push(box(right, ALLIES_TOP, PARTNER.width, allies * look.ally));
  if (!led) {
    if (orders > 0) boxes.push(box(STRIP.left, STRIP.top, frameWidth(orders), STRIP.height));
    return boxes;
  }
  const { folder, enemy, orders: bar } = look;
  boxes.push(
    box(folder.left, folder.top, folder.width, folder.height),
    box(enemy.left, enemy.top, enemy.width, enemies * enemy.height),
    box(look.side, height - bar.bottom - bar.height, ORDERS_WIDTH, bar.height),
  );
  return boxes;
}
