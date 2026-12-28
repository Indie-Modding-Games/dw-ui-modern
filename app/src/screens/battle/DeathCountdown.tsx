import { useQuery } from "../../contract/query";
import { Mark } from "../../parts/Mark";
import { OutlinedText } from "../../parts/OutlinedText";

const BADGE = 120;
const LINE = 3;

/** The seconds a fallen partner has left, over it. */
export function DeathCountdown() {
  const countdown = useQuery("battle.death_countdown", ["battle.overlays"]);
  if (!countdown) return null;
  const { x, y, digit, digit_scale, badge_scale, turn, palette } = countdown;
  return (
    <div className="death-countdown" style={{ left: `${x}%`, top: `${y}%` }}>
      <div
        className="death-badge"
        style={{ transform: `rotate(${turn}deg) scale(${badge_scale}, ${badge_scale})` }}
      >
        <Mark rect={[BADGE * palette, 0, BADGE, BADGE]} />
      </div>
      <div
        className="death-digit"
        style={{ transform: `rotate(${turn}deg) scale(${digit_scale}, ${digit_scale})` }}
      >
        <OutlinedText text={`${digit}`} line={LINE} look="death-number" />
      </div>
    </div>
  );
}
