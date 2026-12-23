import { useSetting } from "../../contract/game";
import { usePlaces } from "../../contract/places";
import { useText } from "../../contract/text";
import { Profile, StatusLine } from "./Profile";
import { MeterRow, PoolRow, StatRow, TirednessRow } from "./StatusRows";

const upTo = (count: number) => Array.from({ length: count }, (_, index) => index);

const clock = (hour = 0, minute = 0) =>
  [hour, minute].map((part) => String(part).padStart(2, "0")).join(":");

function Parameters() {
  const pools = usePlaces("partner.pool.<n>.<id>");
  const stats = usePlaces("partner.stat.<n>.<id>");
  return (
    <div className="status-card parameters">
      <span className="card-title">{useText("partner_menu.section.parameter")}</span>
      {upTo(pools.rows).map((row) => (
        <PoolRow key={row} pools={pools} row={row} />
      ))}
      {upTo(stats.rows).map((row) => (
        <StatRow key={row} stats={stats} row={row} />
      ))}
    </div>
  );
}

function AwakeLine() {
  const awake = usePlaces("partner.awake.<id>");
  const hours = useText("partner_menu.awake.value", {
    wake: clock(awake.number("wake_hour"), awake.number("wake_minute")),
    sleepy: clock(awake.number("sleepy_hour"), awake.number("sleepy_minute")),
  });
  return <StatusLine label="partner_menu.awake" value={hours} />;
}

function useEvolutionText(): string {
  const hours = useSetting("partner.evolution.hours") ?? 0;
  const check = useSetting("partner.evolution.check_hours") ?? -1;
  const left = Math.floor(useSetting("partner.evolution.hours_left") ?? -1);
  const counts = useSetting("evolution_timer_info") !== false && left >= 0;
  const inCheck = counts ? (left > 0 ? "evolution.left" : "evolution.due") : "evolution.value";
  return useText(`partner_menu.${check < 0 ? "hours.value" : inCheck}`, { hours, check, left });
}

function Condition({ extras }: { extras: boolean }) {
  const meters = usePlaces("partner.meter.<n>.<id>");
  const lifetime = useSetting("partner.lifetime_hours") ?? 0;
  const told = useSetting("evolution_timer_info") !== false;
  const short = useSetting("partner.life_short") === true && told;
  const lifetimeText = useText("partner_menu.hours.value", { hours: lifetime });
  const evolutionText = useEvolutionText();
  return (
    <div className="status-card condition">
      <span className="card-title">{useText("partner_menu.section.condition")}</span>
      {upTo(meters.rows).map((row) => (
        <MeterRow key={row} meters={meters} row={row} />
      ))}
      {extras && (
        <>
          <TirednessRow />
          <AwakeLine />
          <StatusLine
            label="partner_menu.lifetime"
            value={lifetimeText}
            look={short ? "life-short" : ""}
          />
          <StatusLine label="partner_menu.evolution" value={evolutionText} />
        </>
      )}
    </div>
  );
}

export function StatusPage({ extras }: { extras: boolean }) {
  return (
    <>
      <Profile extras={extras} />
      <Parameters />
      <Condition extras={extras} />
    </>
  );
}
