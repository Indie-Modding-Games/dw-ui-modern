import type { CSSProperties } from "react";
import "../../styles/orders.css";
import { COLUMN, frameWidth, isDown } from "./strip";

const LAYERS = ["order-cell", "order-well"];

/**
 * What the orders of a strip stand on: a box round them all, or a chain of cells with one well.
 * The first order is the finisher, which has no place on it.
 */
export function OrderFrame({ count, style }: { count: number; style?: CSSProperties }) {
  return (
    <div className="order-frame" style={{ ...style, width: frameWidth(count) }}>
      {LAYERS.map((layer) =>
        Array.from({ length: count - 1 }, (_, place) => (
          <div
            key={`${layer}-${place}`}
            className={`${layer} ${isDown(place) ? "down" : ""}`}
            style={{ left: COLUMN * place }}
          />
        )),
      )}
    </div>
  );
}
