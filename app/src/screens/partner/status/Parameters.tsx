import { useSetting } from "../../../contract/game";
import { type Places, usePlaces } from "../../../contract/places";
import { useText } from "../../../contract/text";
import { Bar, percentOf } from "../../../parts/Bar";
import { FitText } from "../../../parts/FitText";
import { Glyph } from "../../../parts/Glyph";
import type { Face } from "../../../parts/text-width";
import { type PerSkin, useSkin } from "../../../skins/use-skin";

const POOLS = ["hp", "mp"] as const;
const STATS = ["offense", "defense", "speed", "brains"] as const;

interface Rooms {
  icons: boolean;
  label: number;
  value: number;
  face: Face;
  size: number;
  /** A pool in columns, its bar to the most any partner has; or in one text, its bar to its own most. */
  columns: boolean;
}

const ROOMS: PerSkin<Rooms> = {
  pixel: { icons: true, label: 112, value: 80, face: "body", size: 30, columns: true },
  astra: { icons: false, label: 112, value: 134, face: "small", size: 26, columns: false },
};

function Label({ of: name, icon }: { of: string; icon: (typeof POOLS | typeof STATS)[number] }) {
  const { icons, label, face, size } = useSkin(ROOMS);
  return (
    <>
      {icons && <Glyph name={icon} look="row-icon" />}
      <div className="row-label">
        <FitText text={useText(name)} room={label} size={size} face={face} />
      </div>
    </>
  );
}

function Value({ look, text }: { look: string; text: string }) {
  const { value, face, size } = useSkin(ROOMS);
  return (
    <div className={`${look} held-right`}>
      <FitText text={text} room={value} size={size} face={face} held="right" />
    </div>
  );
}

function Pool({ pools, row, now }: { pools: Places; row: number; now: number }) {
  const { columns } = useSkin(ROOMS);
  const most = pools.number(`${row}.value`);
  const fill = columns
    ? percentOf(most, pools.number(`${row}.min`), pools.number(`${row}.max`))
    : percentOf(now, 0, most);
  const name = POOLS[row] ?? "hp";
  return (
    <div className={`parameter-row pool ${name}`}>
      <Label of={pools.text(`${row}.label`)} icon={name} />
      <Bar fill={fill} />
      <Value look="row-value" text={columns ? String(now) : `${now} / ${most}`} />
      {columns && <span className="pool-slash">/</span>}
      {columns && <Value look="pool-most" text={String(most)} />}
    </div>
  );
}

function Stat({ stats, row }: { stats: Places; row: number }) {
  const value = stats.number(`${row}.value`);
  const fill = percentOf(value, stats.number(`${row}.min`), stats.number(`${row}.max`));
  const name = STATS[row] ?? "offense";
  return (
    <div className={`parameter-row ${name}`}>
      <Label of={stats.text(`${row}.label`)} icon={name} />
      <Bar fill={fill} />
      <Value look="row-value" text={String(value)} />
    </div>
  );
}

export function Parameters() {
  const pools = usePlaces("partner.pool.<n>.<id>");
  const stats = usePlaces("partner.stat.<n>.<id>");
  const now = [useSetting("partner.hp") ?? 0, useSetting("partner.mp") ?? 0];
  return (
    <div className="parameters">
      {POOLS.map((name, row) => (
        <Pool key={name} pools={pools} row={row} now={now[row] ?? 0} />
      ))}
      {STATS.map((name, row) => (
        <Stat key={name} stats={stats} row={row} />
      ))}
    </div>
  );
}
