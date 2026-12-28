import type { Answer } from "../../contract/names";
import { useText } from "../../contract/text";
import { Bar, percentOf } from "../../parts/Bar";
import { Glyph } from "../../parts/Glyph";
import { OutlinedText } from "../../parts/OutlinedText";
import { type PerSkin, useSkin } from "../../skins/use-skin";

type Fighter = Answer<"battle.fighters">[number];
type Ally = Answer<"battle.allies">[number];

const LABELS = { hp: "main.stat_labels.0000", mp: "main.stat_labels.0001" };
const LINE = 2;
/** The part of its health under which a partner is in danger. */
const LOW = 5;
/** Whether the bars of the player's side carry a picture and not their name. */
const PICTURED: PerSkin<boolean> = { pixel: false, astra: true };
const PIXEL = 3;
const REST = 46;

interface VitalProps {
  of: keyof typeof LABELS;
  value: number;
  most: number;
  /** Where the bar is while it slides in, in pixels of the original's screen. */
  x?: number | null;
}

/** A bar of the player's side. */
export function Vital({ of, value, most, x = null }: VitalProps) {
  const pictured = useSkin(PICTURED);
  const name = useText(LABELS[of]);
  const low = of === "hp" && value * LOW < most;
  const away = x === null || x === REST ? undefined : `translate(${(x - REST) * PIXEL}px, 0px)`;
  return (
    <div
      className={`fight-vital ${of} ${low ? "low" : ""}`}
      style={away ? { transform: away } : {}}
    >
      {pictured ? (
        <div className="fight-vital-icon">
          <Glyph name={`full-${of}`} />
        </div>
      ) : (
        <span className="fight-vital-name">{name}</span>
      )}
      <Bar fill={percentOf(value, 0, most)} look="fight-vital-bar" />
      <OutlinedText text={`${value}`} line={LINE} look="fight-vital-value" />
    </div>
  );
}

interface PartnerBarsProps {
  of: Fighter;
  slide: { hp_x: number | null; mp_x: number | null } | null;
}

/** What the partner has left; its name and state only show in the skins with a panel. */
export function PartnerBars({ of: partner, slide }: PartnerBarsProps) {
  const name = useText(partner.name_key);
  const status = useText(partner.status_key);
  return (
    <div className={`fighter-bars ${partner.fainted ? "fainted" : ""}`}>
      <div className="fighter-head">
        <span className="fighter-name">{name}</span>
        <span className="fighter-status">{status}</span>
      </div>
      <Vital of="hp" value={partner.hp} most={partner.max_hp} x={slide?.hp_x} />
      <Vital of="mp" value={partner.mp} most={partner.max_mp} x={slide?.mp_x} />
    </div>
  );
}

/** A rival of a battle the player leads. */
export function EnemyCard({ of: enemy }: { of: Fighter }) {
  const name = useText(enemy.name_key);
  const status = useText(enemy.status_key);
  const label = useText(LABELS.hp);
  const marks = [
    enemy.targeted && "targeted",
    enemy.queued && "queued",
    enemy.fainted && "fainted",
  ].filter(Boolean);
  return (
    <div className={`enemy-card ${marks.join(" ")}`}>
      <div className="enemy-head">
        {enemy.tag !== "" && <span className="fighter-tag">{enemy.tag}</span>}
        <span className="enemy-name">{name}</span>
        <span className="enemy-status">{status}</span>
      </div>
      <div className="enemy-life">
        <span className="enemy-label">{label}</span>
        <Bar fill={percentOf(enemy.hp, 0, enemy.max_hp)} look="enemy-bar" />
        <span className="enemy-value">{enemy.hp}</span>
      </div>
    </div>
  );
}

/** The partner of another player; `compact` leaves room for three of them. */
export function AllyCard({ of: ally, compact }: { of: Ally; compact: boolean }) {
  const name = useText(ally.name_key);
  const order = useText(ally.fainted ? "" : ally.order_key);
  const revive = useText("battle.revive_countdown", { seconds: ally.revive_seconds ?? 0 });
  const marks = `${ally.fainted ? "fainted" : ""} ${ally.throw_target ? "throw-target" : ""}`;
  return (
    <div className={`ally ${marks}`}>
      <div className="ally-head">
        <span className="ally-name">{name}</span>
        {ally.revive_seconds !== null && <span className="ally-revive">{revive}</span>}
        {order !== "" && <span className="ally-order">{order}</span>}
      </div>
      <Vital of="hp" value={ally.hp} most={ally.max_hp} />
      {!compact && <Vital of="mp" value={ally.mp} most={ally.max_mp} />}
    </div>
  );
}
