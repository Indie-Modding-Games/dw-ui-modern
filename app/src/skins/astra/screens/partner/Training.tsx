import { useSetting } from "../../../../contract/game";
import { type Places, usePlaces } from "../../../../contract/places";
import { useText } from "../../../../contract/text";
import { Bar, percentOf } from "../../../../parts/Bar";
import { FitText } from "../../../../parts/FitText";
import { usePartnerText } from "./texts";

const POOLS = ["hp", "mp"] as const;
const STATS = ["offense", "defense", "speed", "brains"] as const;
const STAT_ROOM = 118;

/** The six that the gym trains, together: what the fight spends, and what it is fought with. */
export function Training() {
  const pools = usePlaces("partner.pool.<n>.<id>");
  const stats = usePlaces("partner.stat.<n>.<id>");
  const now = [useSetting("partner.hp") ?? 0, useSetting("partner.mp") ?? 0];
  return (
    <div className="astra-partner-box training">
      <div className="astra-partner-title">
        {usePartnerText("training", "partner_menu.section.parameter")}
      </div>
      <div className="astra-trained">
        {POOLS.map((name, row) => (
          <Pool key={name} name={name} pools={pools} row={row} now={now[row]!} />
        ))}
      </div>
      <div className="astra-trained">
        {STATS.map((name, row) => (
          <Stat key={name} name={name} stats={stats} row={row} />
        ))}
      </div>
    </div>
  );
}

interface PoolProps {
  name: string;
  pools: Places;
  row: number;
  now: number;
}

function Pool({ name, pools, row, now }: PoolProps) {
  const most = pools.number(`${row}.value`);
  return (
    <div className="astra-trained-tile pool">
      <div className="astra-pool-words">
        <span className={`astra-pool-name ${name}`}>{useText(pools.text(`${row}.label`))}</span>
        <span className="astra-pool-now">{String(now)}</span>
        <span className="astra-pool-most">{`/ ${most}`}</span>
      </div>
      <Bar fill={percentOf(now, 0, most)} look={`astra-gauge-bar tall ${name}`} />
    </div>
  );
}

function Stat({ name, stats, row }: { name: string; stats: Places; row: number }) {
  const label = usePartnerText(name, stats.text(`${row}.label`));
  const value = stats.number(`${row}.value`);
  const fill = percentOf(value, stats.number(`${row}.min`), stats.number(`${row}.max`));
  return (
    <div className="astra-trained-tile">
      <FitText text={label} room={STAT_ROOM} size={20} />
      <span className="astra-stat-value">{String(value)}</span>
      <Bar fill={fill} look="astra-gauge-bar good" />
    </div>
  );
}
