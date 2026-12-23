import { useSetting } from "../../contract/game";
import { type Places, usePlaces } from "../../contract/places";
import { useText } from "../../contract/text";
import { Bar, percentOf } from "../../parts/Bar";

interface BarRowProps {
  label: string;
  value: string;
  look: string;
  fill: number;
  high?: number;
}

function BarRow({ label, value, look, fill, high }: BarRowProps) {
  return (
    <div className="bar-row">
      <span className="bar-label">{useText(label)}</span>
      <Bar look={look} fill={fill} high={high} />
      <span className="bar-value">{value}</span>
    </div>
  );
}

const POOLS = [
  { look: "pool-hp", most: "partner.max_hp" },
  { look: "pool-mp", most: "partner.max_mp" },
] as const;

function rangeOf(rows: Places, row: string) {
  return {
    label: rows.text(`${row}label`),
    value: rows.number(`${row}value`),
    min: rows.number(`${row}min`),
    max: rows.number(`${row}max`),
  };
}

/** A pool: its bar goes to the most any partner can have, its number to this partner's. */
export function PoolRow({ pools, row }: { pools: Places; row: number }) {
  const { look, most } = POOLS[row] ?? POOLS[0];
  const { label, value, min, max } = rangeOf(pools, `${row}.`);
  return (
    <BarRow
      label={label}
      look={look}
      fill={percentOf(value, min, max)}
      value={`${value} / ${useSetting(most) ?? max}`}
    />
  );
}

export function StatRow({ stats, row }: { stats: Places; row: number }) {
  const { label, value, min, max } = rangeOf(stats, `${row}.`);
  return (
    <BarRow label={label} look="stat" fill={percentOf(value, min, max)} value={String(value)} />
  );
}

export function MeterRow({ meters, row }: { meters: Places; row: number }) {
  const { label, value, min, max } = rangeOf(meters, `${row}.`);
  const twoTone = meters.on(`${row}.two_tone`);
  const middle = twoTone ? (min + max) / 2 : max;
  const percent = useText("partner_menu.percent.value", { value });
  return (
    <BarRow
      label={label}
      look="meter"
      fill={percentOf(value, min, middle)}
      high={twoTone ? percentOf(value, middle, max) : 0}
      value={twoTone ? percent : String(value)}
    />
  );
}

export function TirednessRow() {
  const { label, value, min, max } = rangeOf(usePlaces("partner.tiredness.<id>"), "");
  return (
    <BarRow
      label={label}
      look="tiredness"
      fill={percentOf(value, min, max)}
      value={useText("partner_menu.percent.value", { value })}
    />
  );
}
