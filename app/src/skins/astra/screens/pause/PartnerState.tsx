import { useSetting } from "../../../../contract/game";
import type { Answer } from "../../../../contract/names";
import { useQuery } from "../../../../contract/query";
import { useText } from "../../../../contract/text";
import { Bar, percentOf } from "../../../../parts/Bar";

type Status = Answer<"partner.status">;

/** Its life beside what praise and scolding change. */
export function PartnerState() {
  const status = useQuery("partner.status");
  const wanted = useSetting("menu_vitals") !== false;
  const nickname = useSetting("partner.nickname") ?? "";
  const species = useText(useSetting("partner.name") ?? "");
  const partner = useText("pause_menu.partner");
  return (
    <div className="astra-pause-partner">
      <span className="astra-pause-who">{nickname || species || partner}</span>
      {wanted && status && (
        <div className="astra-pause-state">
          <div className="astra-pause-gauges">
            {status.pools.map((pool) => (
              <Pool key={pool.id} pool={pool} />
            ))}
          </div>
          <div className="astra-pause-gauges">
            {status.meters.map((meter) => (
              <Meter key={meter.id} meter={meter} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Pool({ pool }: { pool: Status["pools"][number] }) {
  const value = Math.max(0, Math.min(pool.value, pool.max));
  return (
    <Gauge
      label={useText(pool.label_key)}
      value={`${value} / ${pool.max}`}
      fill={percentOf(value, 0, pool.max)}
      look={pool.id}
    />
  );
}

/** Below nothing the bar goes the other way, in the colour of what is bad. */
function Meter({ meter }: { meter: Status["meters"][number] }) {
  const { value, max } = meter;
  return (
    <Gauge
      label={useText(meter.label_key)}
      value={useText("partner_menu.percent.value", { value })}
      fill={percentOf(Math.abs(value), 0, max)}
      look={value < 0 ? "bad" : "good"}
    />
  );
}

interface GaugeProps {
  label: string;
  value: string;
  /** In percent. */
  fill: number;
  look: string;
}

function Gauge({ label, value, fill, look }: GaugeProps) {
  return (
    <div className="astra-pause-gauge">
      <div className="astra-pause-words">
        <span className="astra-pause-label">{label}</span>
        <span>{value}</span>
      </div>
      <Bar fill={fill} look={`astra-pause-bar ${look}`} />
    </div>
  );
}
