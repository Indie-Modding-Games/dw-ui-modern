import type { Answer } from "../../contract/names";
import { useQuery } from "../../contract/query";
import "../../styles/tournament-match.css";
import { PIXEL, placeOf } from "./original-screen";

type Match = Answer<"battle.match">;

const ON = ["battle.match"] as const;
const DIGIT = 36;
const NUMBER_CELLS = 4;
const STAT_ROW = 16;
const LABEL = { x: -100, y: -28 } as const;
const BAR = { x: -50, y: -26 } as const;
const VALUE = { x: 52, y: -28 } as const;
const COLUMN_WIDTH = 30;
/** The first and last columns of the wipe also cover the sides of a wide screen. */
const WIDE_BLEED = 1200;

function Digits({ value }: { value: number }) {
  return [...`${Math.max(0, Math.floor(value))}`].map((digit, at) => (
    <span key={at} className="match-digit">
      {digit}
    </span>
  ));
}

function Stats({ stat, counted }: Match) {
  return stat.map(({ label, value, width }, row) => (
    <div key={label}>
      <span className="match-label" style={placeOf(LABEL.x, LABEL.y + row * STAT_ROW)}>
        {label}
      </span>
      <div
        className="match-bar"
        style={{ ...placeOf(BAR.x, BAR.y + row * STAT_ROW), width: Math.floor(width * PIXEL) }}
      />
      {counted && (
        <div
          className="match-value"
          style={{ ...placeOf(VALUE.x, VALUE.y + row * STAT_ROW), width: DIGIT * NUMBER_CELLS }}
        >
          <Digits value={value} />
        </div>
      )}
    </div>
  ));
}

function DamageBox({ partner, rival, damage_label, dealt, taken }: Match) {
  return (
    <div className="match-damage">
      <span className="match-fighter">{partner}</span>
      <span className="match-fighter rival">{rival}</span>
      <span className="match-damage-label">{damage_label}</span>
      <div className="match-total">
        <Digits value={dealt} />
      </div>
      <div className="match-total rival">
        <Digits value={taken} />
      </div>
    </div>
  );
}

/** The columns that close over the scene. */
function Wipe({ columns }: { columns: number[] }) {
  const last = columns.length - 1;
  return (
    <div className="match-frame">
      {columns.map((height, at) => {
        const bleed = at === 0 || at === last ? WIDE_BLEED : 0;
        const left = at * COLUMN_WIDTH - (at === 0 ? WIDE_BLEED : 0);
        const size = { left, width: COLUMN_WIDTH + bleed, height: Math.floor(height * PIXEL) };
        return <div key={at} className="match-wipe" style={size} />;
      })}
    </div>
  );
}

/** Who enters the arena, their stats, and what each one did. */
export function TournamentMatch() {
  const match = useQuery("battle.match", ON);
  if (!match?.shown) return null;
  return (
    <>
      <Wipe columns={match.wipe} />
      <div className="match-frame">
        <span className="match-name" style={{ top: placeOf(0, match.name_y).top }}>
          {match.name}
        </span>
        {match.stats && <Stats {...match} />}
        {match.time_up && <span className="match-time-up">{match.time_up_label}</span>}
        {match.box && <DamageBox {...match} />}
      </div>
    </>
  );
}
