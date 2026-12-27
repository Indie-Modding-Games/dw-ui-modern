import { memo } from "react";
import glint from "../../assets/calendar/glint.png";
import leaf0 from "../../assets/calendar/leaf0.png";
import leaf1 from "../../assets/calendar/leaf1.png";
import leaf2 from "../../assets/calendar/leaf2.png";
import petal from "../../assets/calendar/petal.png";
import seed from "../../assets/calendar/seed.png";
import snow0 from "../../assets/calendar/snow0.png";
import snow1 from "../../assets/calendar/snow1.png";
import snow2 from "../../assets/calendar/snow2.png";
import "../../styles/calendar-life.css";
import type { Season } from "./calendar-art";
import { GLINTS, MOVERS } from "./life";

interface Fall {
  pictures: readonly string[];
  /** How it moves on its way down. */
  way: "turn" | "rock" | "sway";
  /** It has the movers that at least this many seasons share. */
  shared: number;
}

const FALLS: Readonly<Record<Season, Fall>> = {
  spring: { pictures: [petal], way: "turn", shared: 2 },
  summer: { pictures: [seed], way: "rock", shared: 4 },
  autumn: { pictures: [leaf0, leaf1, leaf2], way: "turn", shared: 3 },
  winter: { pictures: [snow0, snow1, snow2], way: "sway", shared: 1 },
};

/** The sea's glints; `lean` leaves half of them out. */
export const Glints = memo(function Glints({ lean }: { lean: boolean }) {
  return GLINTS.map(([left, top, beat, extra], at) =>
    lean && extra ? null : (
      <img key={at} className={`calendar-glint beat-${beat}`} style={{ left, top }} src={glint} />
    ),
  );
});

/** What falls over the page in a season. */
export const Drift = memo(function Drift({ season, lean }: { season: Season; lean: boolean }) {
  const { pictures, way, shared } = FALLS[season];
  return MOVERS.map(([seasons, extra, left, top, path, kind, size, sway], at) =>
    seasons < shared || (lean && extra) ? null : (
      <div key={at} className={`calendar-mover path-${path}`} style={{ left, top }}>
        <img
          className={`calendar-sprite size-${size} ${way}-${sway}`}
          src={pictures[kind % pictures.length]}
        />
      </div>
    ),
  );
});
