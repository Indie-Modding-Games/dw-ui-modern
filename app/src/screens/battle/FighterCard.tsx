import type { ReactNode } from "react";
import type { Answer } from "../../contract/names";
import { useText } from "../../contract/text";
import { Bar, percentOf } from "../../parts/Bar";

type Fighter = Answer<"battle.fighters">[number];
type Ally = Answer<"battle.allies">[number];

const HP = { label: "main.stat_labels.0000", look: "hp" };
const MP = { label: "main.stat_labels.0001", look: "mp" };

interface PoolProps {
  of: typeof HP;
  value: number;
  most: number;
}

function Pool({ of: pool, value, most }: PoolProps) {
  return (
    <div className="fighter-pool">
      <span className="fighter-pool-name">{useText(pool.label)}</span>
      <Bar fill={percentOf(value, 0, most)} look={`fighter-bar ${pool.look}`} />
      <span className="fighter-pool-value">{value}</span>
    </div>
  );
}

interface CardProps {
  of: Fighter;
  look: string;
  tag?: string;
  /** What stands at the right of the name, after the state. */
  notes?: ReactNode;
  children: ReactNode;
}

function Card({ of: fighter, look, tag = "", notes, children }: CardProps) {
  const status = useText(fighter.status_key);
  return (
    <div className={`fighter-card ${look} ${fighter.fainted ? "fainted" : ""}`}>
      <div className="fighter-head">
        {tag !== "" && <span className="fighter-tag">{tag}</span>}
        <span className="fighter-name">{useText(fighter.name_key)}</span>
        <div className="fighter-notes">
          {notes}
          {status !== "" && <span className="fighter-status">{status}</span>}
        </div>
      </div>
      {children}
    </div>
  );
}

export function PartnerCard({ of: partner }: { of: Fighter }) {
  return (
    <Card of={partner} look="partner">
      <Pool of={HP} value={partner.hp} most={partner.max_hp} />
      <Pool of={MP} value={partner.mp} most={partner.max_mp} />
    </Card>
  );
}

/** `led` is a battle the player leads: it names each rival and marks the ones aimed at. */
export function EnemyCard({ of: enemy, led }: { of: Fighter; led: boolean }) {
  const marks = led ? `${enemy.targeted ? "targeted" : ""} ${enemy.queued ? "queued" : ""}` : "";
  return (
    <Card of={enemy} look={marks} tag={led ? enemy.tag : ""}>
      {(enemy.hp_bar || led) && <Pool of={HP} value={enemy.hp} most={enemy.max_hp} />}
    </Card>
  );
}

function AllyNotes({ of: ally }: { of: Ally }) {
  const order = useText(ally.fainted ? "" : ally.order_key);
  const revive = useText("battle.revive_countdown", { seconds: ally.revive_seconds ?? 0 });
  return (
    <>
      {ally.revive_seconds !== null && <span className="ally-revive">{revive}</span>}
      {order !== "" && <span className="ally-order">{order}</span>}
    </>
  );
}

/** The partner of another player; `compact` leaves room for three of them. */
export function AllyCard({ of: ally, compact }: { of: Ally; compact: boolean }) {
  const look = `ally ${compact ? "compact" : ""} ${ally.throw_target ? "throw-target" : ""}`;
  return (
    <Card of={ally} look={look} notes={<AllyNotes of={ally} />}>
      <Pool of={HP} value={ally.hp} most={ally.max_hp} />
      {!compact && <Pool of={MP} value={ally.mp} most={ally.max_mp} />}
    </Card>
  );
}
