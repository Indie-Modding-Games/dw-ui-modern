import type { Answer } from "../../contract/names";
import { OutlinedText } from "../../parts/OutlinedText";
import { type PerSkin, useSkin } from "../../skins/use-skin";

type Bar = Answer<"battle.hp_bars">["bars"][number];
type Fighter = Answer<"battle.fighters">[number];

/** In pixels of the original's screen, three dp each. */
const PIXEL = 3;
const LINE = 2;
const FULL = 50;
const VALUE = { top: -9, digits: 4 };
const BAR_HEIGHT = 7;

/** How a skin draws a bar: where its number starts and how wide a digit is, and its size on screen. */
interface LifeLook {
  value: number;
  digit: number;
  scale: number;
}
const LIFE_LOOKS: PerSkin<LifeLook> = {
  pixel: { value: 109 / 3, digit: 14 / 3, scale: 1 },
  astra: { value: 33, digit: 7, scale: 0.7 },
};
const FRAME = 55;

const valueLeft = ({ value, digit }: LifeLook, digits: string): number =>
  value + digit * (VALUE.digits - digits.length);
const TAG = { left: -12 };
const STRIPS = Array.from({ length: 25 }, (_, at) => at);
const STRIP = (FULL * PIXEL) / STRIPS.length;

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

/** The room of a bar from the place of its rival, in dp; a smaller one keeps the room of a whole one. */
export function lifeBarBox({ left, top }: Bar, tagged: boolean) {
  const from = tagged ? TAG.left : 0;
  return {
    left: (left + from) * PIXEL,
    top: (top + VALUE.top) * PIXEL,
    width: (FRAME - from) * PIXEL,
    height: (BAR_HEIGHT - VALUE.top) * PIXEL,
  };
}

/** The line from a bar to its rival. */
function Line({ left, top }: { left: number; top: number }) {
  const down = top + BAR_HEIGHT - 1;
  const length = Math.hypot(left, down) + 1;
  const turn = (Math.atan2(-down, -left) * 180) / Math.PI;
  const place = { left: left * PIXEL, top: down * PIXEL, width: length * PIXEL };
  return <div className="life-line" style={{ ...place, transform: `rotate(${turn}deg)` }} />;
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
  const look = useSkin(LIFE_LOOKS);
  const part = Math.max(0, Math.min(FULL, bar.fill)) / FULL;
  const fill = Math.max(bar.hp > 0 ? 1 : 0, part * FULL) * PIXEL;
  const marks = `${fighter?.targeted ? "targeted" : ""} ${fighter?.queued ? "queued" : ""}`;
  const digits = `${Math.floor(bar.hp)}`.slice(-VALUE.digits);
  return (
    <div
      className={`rival-life ${lookOf(bar.fill)} ${marks}`}
      style={{ left, top, transform: `scale(${look.scale}, ${look.scale})` }}
    >
      <Line left={bar.left} top={bar.top} />
      <div className="life-bar" style={{ left: bar.left * PIXEL, top: bar.top * PIXEL }}>
        <div className="life-frame" style={{ width: FRAME * PIXEL }} />
        <div className="life-fill" style={{ width: fill }}>
          {STRIPS.map((at) => (
            <div
              key={at}
              className="life-strip"
              style={{ left: at * STRIP, opacity: at / (STRIPS.length - 1) }}
            />
          ))}
        </div>
        <div className="life-value" style={{ left: valueLeft(look, digits) * PIXEL }}>
          {[...digits].map((digit, at) => (
            <OutlinedText key={at} text={digit} line={LINE} look="life-digit" />
          ))}
        </div>
        {fighter && fighter.tag !== "" && <div className="life-tag">{fighter.tag}</div>}
      </div>
    </div>
  );
}
