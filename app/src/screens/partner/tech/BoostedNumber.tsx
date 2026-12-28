import arrows from "../../../assets/boost_arrows.png";
import { type Rect, Sprite } from "../../../parts/Sprite";

const ARROWS = { src: arrows, width: 64, height: 32 };
const SCALE = 0.5;
const UP: Rect = [0, 0, 28, 32];
const DOWN: Rect = [36, 0, 28, 32];

export function BoostArrow({ up = false }: { up?: boolean }) {
  return (
    <div className="boost">
      <Sprite of={ARROWS} rect={up ? UP : DOWN} scale={SCALE} />
    </div>
  );
}

/** The power or the cost of a technique; one the partner is good at hits harder and costs less. */
export function BoostedNumber({ look, value, boosted }: BoostedNumberProps) {
  return (
    <div className={`tech-number ${look} ${boosted ? "boosted" : ""}`}>
      <span>{value}</span>
      {boosted && <BoostArrow up={look === "power"} />}
    </div>
  );
}

interface BoostedNumberProps {
  look: "power" | "mp";
  value: number;
  boosted: boolean;
}
