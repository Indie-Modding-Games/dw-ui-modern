import type { Box } from "./clear-spot";

/** Where the panels of the battle stand, in dp; the marks over the fighters keep off them. */
const SIDE = 24;
const PANEL_WIDTH = 356;
const PARTNER = { bottom: 56, height: 153 };
const ENEMIES = { top: 290, named: 56, withBar: 85 };
const ALLIES = { top: 132, width: 302, height: 92 };
const STRIP = { top: 18, height: 55, width: 300 };
const ORDERS = { left: 400, bottom: 56, height: 134 };
const PROMPTS = { bottom: 16, width: 300, height: 28 };

interface Shown {
  width: number;
  height: number;
  /** Whether each enemy shows its health in its panel. */
  enemies: readonly boolean[];
  allies: number;
  /** Whether the player leads the battle from the bar at the foot. */
  led: boolean;
}

const box = (left: number, top: number, width: number, height: number): Box => ({
  left,
  top,
  right: left + width,
  bottom: top + height,
});

export function hudBoxes({ width, height, enemies, allies, led }: Shown): Box[] {
  const enemiesHeight = enemies.reduce(
    (sum, bar) => sum + (bar ? ENEMIES.withBar : ENEMIES.named),
    0,
  );
  const right = width - SIDE;
  const boxes = [
    box(SIDE, height - PARTNER.bottom - PARTNER.height, PANEL_WIDTH, PARTNER.height),
    box(right - PANEL_WIDTH, ENEMIES.top, PANEL_WIDTH, enemiesHeight),
    box(
      right - PROMPTS.width,
      height - PROMPTS.bottom - PROMPTS.height,
      PROMPTS.width,
      PROMPTS.height,
    ),
    led
      ? box(ORDERS.left, height - ORDERS.bottom - ORDERS.height, right - ORDERS.left, ORDERS.height)
      : box((width - STRIP.width) / 2, STRIP.top, STRIP.width, STRIP.height),
  ];
  if (allies > 0) boxes.push(box(SIDE, ALLIES.top, ALLIES.width, allies * ALLIES.height));
  return boxes;
}
