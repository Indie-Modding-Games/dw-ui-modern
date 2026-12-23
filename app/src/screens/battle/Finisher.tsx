import { act } from "../../contract/game";
import { useQuery } from "../../contract/query";
import { useText } from "../../contract/text";
import { Bar, percentOf } from "../../parts/Bar";
import { Key } from "../../parts/Prompt";

const SEGMENTS = Array.from({ length: 6 }, (_, at) => at);
const FULL = 100;

const segmentsOf = (progress: number, goal: number): number =>
  goal > 0 ? Math.floor((progress * SEGMENTS.length) / goal) : 0;

/** How far the finisher is; `able` is whether the partner stands to do it. */
export function Finisher({ able }: { able: boolean }) {
  const finisher = useQuery("battle.finisher");
  const label = useText("battle.finisher");
  const said = useText("battle.finisher_ready");
  if (!finisher) return null;
  const { progress, goal } = finisher;
  const ready = finisher.ready && able;
  const percent = Math.floor(percentOf(progress, 0, goal));
  const filled = finisher.ready ? SEGMENTS.length : segmentsOf(progress, goal);
  return (
    <div className={`finisher ${ready ? "ready" : ""}`}>
      <span className="finisher-label">{label}</span>
      {SEGMENTS.map((at) => (
        <div key={at} className={`finisher-segment ${at < filled ? "filled" : ""}`} />
      ))}
      <span className="finisher-percent">{ready ? said : percent > 0 ? `${percent}%` : ""}</span>
      {ready && <Key action="extra" />}
    </div>
  );
}

/** The bar that fills while the player presses for the finisher. */
export function Charge() {
  const finisher = useQuery("battle.finisher");
  const title = useText("battle.charge");
  const hint = useText("battle.charge_hint");
  if (!finisher?.charging) return null;
  return (
    <div className="charge" onClick={() => act("battle.charge")}>
      <span className="charge-title">{title}</span>
      <Bar fill={Math.min(FULL, finisher.charge)} look="fighter-bar charge-bar" />
      <div className="charge-hint">
        <Key action="confirm" />
        <span>{hint}</span>
      </div>
    </div>
  );
}
