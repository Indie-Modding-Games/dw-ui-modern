import { useSetting } from "../../contract/game";
import type { Answer } from "../../contract/names";
import { useQuery } from "../../contract/query";
import { useText } from "../../contract/text";
import { Bar, percentOf } from "../../parts/Bar";

function Vital({ pool }: { pool: Answer<"partner.status">["pools"][number] }) {
  const value = Math.max(0, Math.min(pool.value, pool.max));
  return (
    <div className={`vital of-${pool.id}`}>
      <span className="vital-label">{useText(pool.label_key)}</span>
      <Bar look={pool.id} fill={percentOf(value, 0, pool.max)} />
      <span className="vital-value">{`${value}/${pool.max}`}</span>
    </div>
  );
}

/** The partner's life and energy at the foot of the menu. */
export function Vitals() {
  const status = useQuery("partner.status");
  if (useSetting("menu_vitals") === false || !status) return null;
  return (
    <div className="vitals">
      {status.pools.map((pool) => (
        <Vital key={pool.id} pool={pool} />
      ))}
    </div>
  );
}
