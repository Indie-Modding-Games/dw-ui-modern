import { useSetting } from "../../../../contract/game";
import { type Places, usePlaces } from "../../../../contract/places";
import { useText } from "../../../../contract/text";
import { percentOf } from "../../../../parts/Bar";
import { FitText } from "../../../../parts/FitText";
import { Gauge } from "./Gauge";
import { usePartnerText } from "./texts";

const POOLS = ["hp", "mp"] as const;
const STATS = ["offense", "defense", "speed", "brains"] as const;
const HAPPINESS = 0;
const DISCIPLINE = 1;
const VIRUS = 2;

/** How the partner is now: what ails it, and what goes up and down through the day. */
export function Condition({ extras }: { extras: boolean }) {
  const meters = usePlaces("partner.meter.<n>.<id>");
  const pools = usePlaces("partner.pool.<n>.<id>");
  const now = [useSetting("partner.hp") ?? 0, useSetting("partner.mp") ?? 0];
  return (
    <div className="astra-partner-part">
      <div className="astra-partner-title">
        <span>{useText("partner_menu.section.condition")}</span>
        <Ails />
      </div>
      <div className="astra-pairs">
        {POOLS.map((name, row) => (
          <Pool key={name} pools={pools} row={row} now={now[row]!} />
        ))}
        <Share meters={meters} row={HAPPINESS} />
        <Share meters={meters} row={DISCIPLINE} />
        {extras && <Tiredness />}
        <Virus meters={meters} />
      </div>
    </div>
  );
}

function Ails() {
  const count = useSetting("partner.condition.count") ?? 0;
  const keys = usePlaces("partner.condition.<n>.key");
  const none = useText("partner_menu.condition.none");
  return (
    <div className="astra-ails">
      {count === 0 && <span className="astra-ail well">{none}</span>}
      {Array.from({ length: count }, (_, row) => (
        <Ail key={row} text={keys.text(`${row}`)} />
      ))}
    </div>
  );
}

function Ail({ text }: { text: string }) {
  return <span className="astra-ail">{useText(text)}</span>;
}

function Pool({ pools, row, now }: { pools: Places; row: number; now: number }) {
  const most = pools.number(`${row}.value`);
  return (
    <Gauge
      label={useText(pools.text(`${row}.label`))}
      value={`${now} / ${most}`}
      fill={percentOf(now, 0, most)}
      look="pool"
    />
  );
}

/** Below nothing the bar goes the other way, in the colour of what is bad. */
function Share({ meters, row }: { meters: Places; row: number }) {
  const value = meters.number(`${row}.value`);
  return (
    <Gauge
      label={useText(meters.text(`${row}.label`))}
      value={useText("partner_menu.percent.value", { value })}
      fill={percentOf(Math.abs(value), 0, meters.number(`${row}.max`))}
      look={value < 0 ? "bad" : "good"}
    />
  );
}

function Tiredness() {
  const fields = usePlaces("partner.tiredness.<id>");
  const value = fields.number("value");
  return (
    <Gauge
      label={useText(fields.text("label"))}
      value={useText("partner_menu.percent.value", { value })}
      fill={percentOf(value, fields.number("min"), fields.number("max"))}
      look="bad"
    />
  );
}

/** Out of those that end in a bad evolution. */
function Virus({ meters }: { meters: Places }) {
  const value = meters.number(`${VIRUS}.value`);
  const most = meters.number(`${VIRUS}.max`);
  return (
    <Gauge
      label={useText(meters.text(`${VIRUS}.label`))}
      value={`${value} / ${most}`}
      fill={percentOf(value, 0, most)}
      look="bad"
    />
  );
}

export function Stats() {
  const stats = usePlaces("partner.stat.<n>.<id>");
  return (
    <div className="astra-stats">
      {STATS.map((name, row) => (
        <Stat key={name} name={name} stats={stats} row={row} />
      ))}
    </div>
  );
}

function Stat({ name, stats, row }: { name: string; stats: Places; row: number }) {
  const label = usePartnerText(name, stats.text(`${row}.label`));
  return (
    <div className="astra-stat">
      <FitText text={label} room={116} size={20} />
      <span className="astra-stat-value">{String(stats.number(`${row}.value`))}</span>
    </div>
  );
}
