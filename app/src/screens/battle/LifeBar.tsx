import type { Answer } from "../../contract/names";
import { OutlinedText } from "../../parts/OutlinedText";

type Bar = Answer<"battle.hp_bars">["bars"][number];
type Fighter = Answer<"battle.fighters">[number];

/** In pixels of the original's screen, three dp each. */
const PIXEL = 3;
const LINE = 2;
const FRAME = { width: 55, height: 7 };
const FILL = { length: 50 };
const VALUE = { left: 33, top: -9, width: 28, height: 8, digits: 4 };
const TAG = { left: -12 };
const STRIPS = Array.from({ length: 25 }, (_, at) => at);
const STRIP = (FILL.length * PIXEL) / STRIPS.length;

/** The least health of each colour, the bar being 50 long. */
const LOOKS = [
  [46, "full"],
  [37, "good"],
  [28, "fair"],
  [19, "worn"],
  [13, "half"],
  [8, "low"],
  [0, "last"],
] as const;

const lookOf = (fill: number): string => LOOKS.find(([least]) => fill >= least)?.[1] ?? "last";

/** What a bar covers from the place of its rival, in dp. */
export function lifeBarBox({ left, top }: Bar, tagged: boolean) {
  const from = tagged ? TAG.left : 0;
  return {
    left: (left + from) * PIXEL,
    top: (top + VALUE.top) * PIXEL,
    width: (VALUE.left + VALUE.width - from) * PIXEL,
    height: (FRAME.height - VALUE.top) * PIXEL,
  };
}

interface LifeBarProps {
  bar: Bar;
  /** The rival, in a battle that names each one. */
  fighter: Fighter | undefined;
  left: number;
  top: number;
}

/** The health of a rival beside it; the bar pales to the right, as the original's. */
export function LifeBar({ bar, fighter, left, top }: LifeBarProps) {
  const fill = Math.max(0, Math.min(FILL.length, bar.fill)) * PIXEL;
  const marks = `${fighter?.targeted ? "targeted" : ""} ${fighter?.queued ? "queued" : ""}`;
  const digits = `${Math.floor(bar.hp)}`.slice(-VALUE.digits);
  return (
    <div
      className={`rival-life ${lookOf(bar.fill)} ${marks}`}
      style={{ left: left + bar.left * PIXEL, top: top + bar.top * PIXEL }}
    >
      <div className="life-frame" />
      <div className="life-fill" style={{ width: fill }}>
        {STRIPS.map((at) => (
          <div
            key={at}
            className="life-strip"
            style={{ left: at * STRIP, opacity: at / (STRIPS.length - 1) }}
          />
        ))}
      </div>
      <div className="life-value">
        {[...digits].map((digit, at) => (
          <OutlinedText key={at} text={digit} line={LINE} look="life-digit" />
        ))}
      </div>
      {fighter && fighter.tag !== "" && <div className="life-tag">{fighter.tag}</div>}
    </div>
  );
}
