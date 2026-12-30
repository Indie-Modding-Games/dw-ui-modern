import { useSetting } from "../../contract/game";
import { useText } from "../../contract/text";
import { FitText } from "../../parts/FitText";
import { textWidth } from "../../parts/text-width";
import { coinsOf, MAP, type Point, spotsOf } from "./coins";
import { Checks } from "./Checks";
import { Drawing, Picture, Wiped } from "./Drawing";
import { Notes } from "./Notes";
import { type Goal, LEVEL, nameOf, placeOf, useProgress, useTitle } from "./notebook";
import { BOOK, drawingOf, MAP as COINS } from "./notebook-art";
import type { PageProps } from "./page";
import { Plate } from "./Plate";
import { Stamp } from "./Stamp";
import type { Shown, View } from "./view";

const PAGE = { width: 1920, height: 1080 };
/** Where the chart opens from. */
const MIDDLE = 700;
const COIN = { width: 180, height: 180 };
const FACE = { width: 126, height: 126 };
const ROLL = { width: 121, height: 1043 };
const CARD = { width: 540, height: 1060 };
const SCENE = { width: 470, height: 266 };
const DRAWING = { width: 400, height: 320 };
const LETTERS = { title: 46, line: 30, notes: 31, stamp: 36 };
const ROOM = { goal: 740, checks: 420, name: 440, tag: 270, seal: 290 };
/** What a tag keeps at its sides, in letters. */
const SIDES = 0.8;
const NOTES = { width: 440, height: 470 };
const THERE = { opens: 1.9, picks: 0.6 };
/** A coin nearer to its spot than this covers it. */
const NEAR = 30;
const RIM = 78;
const DASH = { length: 14, every: 25 };

export const chartPlaces = (goal: Goal) => coinsOf(spotsOf(goal.entries));

/** The spot on the map and the dashes that lead from it to its coin. */
function Way({ from, to, on }: { from: Point; to: Point; on: boolean }) {
  const x = to.x - from.x;
  const y = to.y - from.y;
  const far = Math.hypot(x, y);
  if (far < NEAR) return null;
  const turn = (Math.atan2(y, x) * 180) / Math.PI;
  const dashes = Math.max(0, Math.floor((far - RIM) / DASH.every));
  return (
    <>
      {Array.from({ length: dashes }, (_, at) => {
        const along = ((at + 1) * DASH.every) / far;
        return (
          <div
            key={at}
            className="chart-dash"
            style={{
              left: from.x + x * along - DASH.length / 2,
              top: from.y + y * along,
              transform: `rotate(${turn}deg)`,
            }}
          />
        );
      })}
      <div className="chart-spot" style={{ left: from.x, top: from.y }}>
        {on && <div className="chart-ping" />}
      </div>
    </>
  );
}

function Tag({ text, done }: { text: string; done: boolean }) {
  const fontSize = Math.min(LETTERS.line, ROOM.tag / (textWidth(text) + SIDES));
  return (
    <div className="chart-tag-room">
      <div className={`notebook-line chart-tag ${done ? "done" : ""}`} style={{ fontSize }}>
        {text}
      </div>
    </div>
  );
}

interface CoinProps {
  shown: Shown;
  at: number;
  place: Point;
  onPick: () => void;
}

function Coin({ shown, at, place, onPick }: CoinProps) {
  const { goal, chosen, before, news } = shown;
  const entry = goal.entries[at];
  const name = useText(entry ? nameOf(entry) : "");
  if (!entry) return null;
  const on = at === chosen;
  const turns = on && before !== undefined;
  const shaded = entry.level === LEVEL.rumour || entry.level === LEVEL.place;
  return (
    <div
      className={`chart-coin ${on ? "on" : ""}`}
      style={{ left: place.x, top: place.y }}
      onClick={onPick}
    >
      <div className={`chart-lands slot-${at}`}>
        {on && <div className="chart-halo" />}
        <div key={turns ? "turns" : ""} className={`chart-in ${turns ? "chart-turns" : ""}`}>
          <div className="chart-metal">
            <Plate name="coin" size={COIN} />
          </div>
          <div className={`chart-face ${shaded ? "shaded" : ""}`}>
            <Picture reference={drawingOf(entry.drawing, COINS[entry.level])} room={FACE} />
          </div>
          {entry.level === LEVEL.nothing && <div className="notebook-ask chart-ask">?</div>}
        </div>
        {entry.level > LEVEL.nothing && <Tag text={name} done={entry.level === LEVEL.done} />}
        {news.has(at) && <div className="notebook-news" />}
      </div>
    </div>
  );
}

function Heading({ goal }: { goal: Goal }) {
  const { parts, share } = useProgress(goal);
  const { conditions } = goal;
  return (
    <div className={`chart-head ${conditions.length > 0 ? "checked" : ""}`}>
      <div className="notebook-title chart-title">
        <FitText text={useTitle(goal)} room={ROOM.goal} size={LETTERS.title} />
      </div>
      <div className="notebook-line chart-progress">
        <FitText text={parts.join(" · ")} room={ROOM.goal} size={LETTERS.line} />
      </div>
      <Checks of={conditions} room={ROOM.checks} size={LETTERS.line} look="chart-checks" stacked />
      <div className="notebook-meter chart-meter">
        <div className="notebook-meter-fill" style={{ width: `${share * 100}%` }} />
      </div>
    </div>
  );
}

function Sheet({ goal }: { goal: Goal }) {
  const map = useSetting("notebook.map") ?? "";
  return (
    <>
      <Plate name="map_frame" size={PAGE} />
      <div className="chart-map">
        <Picture reference={map} room={MAP} cover />
        <div className="chart-cloud one" />
        <div className="chart-cloud two" />
        <div className="chart-cloud three" />
      </div>
      <Heading goal={goal} />
    </>
  );
}

function Card({ view }: { view: View }) {
  const { goal, chosen, before, opens } = view;
  const entry = goal.entries[chosen];
  const name = useText(entry ? nameOf(entry) : "");
  const place = useText(entry ? placeOf(entry) : "");
  if (!entry) return null;
  const done = entry.level === LEVEL.done;
  return (
    <>
      <Wiped on>
        <div className="notebook-title chart-card-name">
          <FitText text={name} room={ROOM.name} size={LETTERS.title} />
        </div>
        <div className="notebook-line chart-card-place">
          <FitText text={place} room={ROOM.name} size={LETTERS.line} />
        </div>
      </Wiped>
      {entry.place !== "" && (
        <div className="chart-scene notebook-bloom">
          <Picture reference={drawingOf(entry.drawing, "acu")} room={SCENE} cover />
          <div className="notebook-tape chart-tape" />
          <div className="notebook-tape chart-tape other" />
        </div>
      )}
      <div className="chart-drawing">
        <Drawing of={entry} kinds={BOOK} room={DRAWING} before={before} />
      </div>
      {entry.level === LEVEL.nothing && <div className="notebook-ask chart-nobody">?</div>}
      <div className="chart-notes">
        <Notes
          of={entry}
          room={NOTES}
          size={LETTERS.notes}
          writes={before === undefined || done ? undefined : opens ? THERE.opens : THERE.picks}
        />
      </div>
      {done && (
        <Stamp
          text={goal.stamp}
          size={LETTERS.stamp}
          room={ROOM.seal}
          look="chart-seal"
          hits={before !== undefined}
        />
      )}
    </>
  );
}

/** The chart comes out from between its two rolls, a half to each side. */
function Unrolling({ goal }: { goal: Goal }) {
  return (
    <>
      <div className="chart-half left" style={{ width: MIDDLE }}>
        <div className="chart-half-in">
          <Sheet goal={goal} />
        </div>
      </div>
      <div className="chart-half right" style={{ left: MIDDLE, width: PAGE.width - MIDDLE }}>
        <div className="chart-half-in">
          <div className="chart-half-sheet" style={{ left: -MIDDLE }}>
            <Sheet goal={goal} />
          </div>
        </div>
      </div>
      <div className="chart-roll left">
        <Plate name="roll" size={ROLL} />
      </div>
      <div className="chart-roll right">
        <Plate name="roll" size={ROLL} />
      </div>
    </>
  );
}

/** The notebook as a map on the table: a coin near each entry's place, and the chosen one on the card beside it. */
export function Chart({ view, onPick }: PageProps) {
  const { goal, chosen, opens, turn } = view;
  const spots = spotsOf(goal.entries);
  const coins = coinsOf(spots);
  return (
    <div className={`chart-table ${opens ? "opens" : ""}`}>
      {opens ? <Unrolling goal={goal} /> : <Sheet goal={goal} />}
      <div key={goal.number} className="chart-coins">
        {goal.entries.map((entry, at) =>
          entry.level < LEVEL.place ? null : (
            <Way
              key={at}
              from={spots[at] ?? { x: 0, y: 0 }}
              to={coins[at] ?? { x: 0, y: 0 }}
              on={at === chosen}
            />
          ),
        )}
        {goal.entries.map((_, at) => (
          <Coin
            key={at}
            shown={view}
            at={at}
            place={coins[at] ?? { x: 0, y: 0 }}
            onPick={() => onPick(at)}
          />
        ))}
      </div>
      <div className="chart-card">
        <Plate name="card" size={CARD} />
        <div key={turn} className="chart-card-in">
          <Card view={view} />
        </div>
      </div>
    </div>
  );
}
