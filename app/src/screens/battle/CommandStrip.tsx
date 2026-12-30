import { useQuery } from "../../contract/query";
import { OrderFrame } from "../../parts/orders/OrderFrame";
import { OrderIcon } from "../../parts/orders/OrderIcon";
import { buttonLeft, isDown, placeOf } from "../../parts/orders/strip";
import { OrderName } from "./OrderName";
import type { Orders } from "./use-orders";

/** In pixels of the original's screen, three dp each. */
const PIXEL = 3;
const REST = { top: -100, bottom: -68, blink: false };
const HEIGHT = REST.bottom - REST.top;
const ICON = 16;
/** Where the strip of a cup match stands. */
const FOOT = { top: 68, bottom: 100 };

/** Where the strip is while it slides in and out: its frame stretches, and its icons with it. */
function slideOf({ top, bottom }: { top: number; bottom: number }) {
  const height = bottom - top;
  if (top === REST.top && height === HEIGHT) return {};
  const down = `translate(0px, ${(top - REST.top) * PIXEL}px)`;
  return {
    frame: { transform: `${down} scale(1, ${height / HEIGHT})` },
    icon: { transform: `${down} scale(1, ${Math.max(0, height - ICON) / ICON})` },
  };
}

/** The orders of a battle where the partner fights on its own; nothing is picked while it is `still`. */
export function CommandStrip({ orders, still }: { orders: Orders; still: boolean }) {
  const strip = useQuery("battle.strip", ["battle.strip_moved"]) ?? REST;
  const { commands, focused } = orders;
  if (commands.length === 0) return null;
  const foot = strip.top === FOOT.top && strip.bottom === FOOT.bottom;
  const slide = foot ? {} : slideOf(strip);
  return (
    <div className={`fight-orders ${foot ? "at-foot" : ""} ${orders.bag.open ? "by-bag" : ""}`}>
      <OrderFrame count={commands.length} style={slide.frame} />
      {commands.map((command, at) => {
        if (command.icon === "") return null;
        const place = placeOf(at, commands.length);
        const marks = `${command.current ? "current" : ""} ${command.available ? "" : "unavailable"}`;
        return (
          <button
            key={command.command}
            className={`order-tile ${isDown(place) ? "down" : ""} ${marks}`}
            style={{ left: buttonLeft(place), ...slide.icon }}
            {...orders.button(command)}
          >
            <div className="order-face">
              <OrderIcon
                icon={command.icon}
                image={command.icon_image}
                blink={command === focused && strip.blink}
              />
            </div>
            {!still && <div className="order-cursor" />}
          </button>
        );
      })}
      {!still && focused && <OrderName of={focused} />}
    </div>
  );
}
