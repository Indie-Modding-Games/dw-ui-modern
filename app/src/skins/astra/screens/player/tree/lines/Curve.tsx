import { memo } from "react";
import { type Point, piecesOf } from "./pieces";

interface CurveProps {
  from: Point;
  to: Point;
  width: number;
  /** What it says, which gives it its colour. */
  look: "past" | "other" | "next" | "pointed" | "later";
}

const isSame = (one: Point, other: Point) => one.x === other.x && one.y === other.y;

/** A way between two forms. */
export const Curve = memo(
  function Curve({ from, to, width, look }: CurveProps) {
    // Each piece goes a little into the next, so that no gap shows where they turn.
    const joint = width / 3;
    return (
      <>
        {piecesOf(from, to).map(({ x, y, length, turn }, at) => (
          <div
            key={at}
            className={`astra-way ${look}`}
            style={{
              left: x,
              top: y - width / 2,
              width: length + joint,
              height: width,
              transform: `rotate(${turn}deg)`,
            }}
          />
        ))}
      </>
    );
  },
  (last, next) =>
    last.width === next.width &&
    last.look === next.look &&
    isSame(last.from, next.from) &&
    isSame(last.to, next.to),
);
