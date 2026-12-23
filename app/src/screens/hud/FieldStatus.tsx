import { useSetting } from "../../contract/game";
import type { Answer, Row } from "../../contract/names";
import { useQuery, useQueryPart } from "../../contract/query";
import { useText } from "../../contract/text";
import { Bar, percentOf } from "../../parts/Bar";
import { ClockTime } from "./ClockTime";

type Status = Answer<"partner.status">;

function Clock() {
  const day = useQueryPart("clock.now", (clock) => clock.day) ?? 0;
  const year = useQueryPart("clock.now", (clock) => clock.year) ?? 0;
  const date = useText("hud.clock.date", { day, year });
  const digital = useSetting("digital_time") !== false;
  return (
    <div className="field-clock">
      {digital && (
        <span className="field-time">
          <ClockTime />
        </span>
      )}
      <span className="field-date">{date}</span>
    </div>
  );
}

/** A two-tone bar fills to the middle of its range, then again over it in its second colour. */
function Meter({ meter }: { meter: Status["meters"][number] }) {
  const { value, min, max } = meter;
  const middle = meter.two_tone ? (min + max) / 2 : max;
  return (
    <div className="field-row">
      <span className="field-label">{useText(meter.label_key)}</span>
      <Bar
        look="meter"
        fill={percentOf(value, min, middle)}
        high={meter.two_tone ? percentOf(value, middle, max) : 0}
      />
      <span className="field-value">{value}</span>
    </div>
  );
}

function Pool({ pool }: { pool: Status["pools"][number] }) {
  return (
    <div className="field-row">
      <span className="field-label">{useText(pool.label_key)}</span>
      <Bar look={pool.id} fill={percentOf(pool.value, 0, pool.max)} />
      <span className="field-value wide">{`${pool.value} / ${pool.max}`}</span>
    </div>
  );
}

function Need({ need }: { need: Row<"partner.needs"> }) {
  return (
    <div className={`need ${need.active ? "active" : ""}`}>
      <span>{useText(need.label_key)}</span>
    </div>
  );
}

export function FieldStatus() {
  const status = useQuery("partner.status");
  const needs = useQuery("partner.needs") ?? [];
  return (
    <div className="field-status">
      <Clock />
      {status?.meters.map((meter) => (
        <Meter key={meter.id} meter={meter} />
      ))}
      <div className="needs">
        {needs.map((need) => (
          <Need key={need.id} need={need} />
        ))}
      </div>
      {status?.pools.map((pool) => (
        <Pool key={pool.id} pool={pool} />
      ))}
    </div>
  );
}
