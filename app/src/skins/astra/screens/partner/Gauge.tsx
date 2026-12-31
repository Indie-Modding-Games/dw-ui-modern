import { Bar } from "../../../../parts/Bar";

interface GaugeProps {
  label: string;
  value: string;
  /** In percent. */
  fill: number;
  /** What its colour says: a pool, something good to have, or something bad. */
  look: "pool" | "good" | "bad";
}

export function Gauge({ label, value, fill, look }: GaugeProps) {
  return (
    <div className="astra-gauge">
      <div className="astra-gauge-words">
        <span className="astra-gauge-label">{label}</span>
        <span className="astra-gauge-value">{value}</span>
      </div>
      <Bar fill={fill} look={`astra-gauge-bar ${look}`} />
    </div>
  );
}
