import { useEffect, useState } from "react";
import { useSetting } from "../../contract/game";
import { useText } from "../../contract/text";
import { FitText } from "../../parts/FitText";
import { textWidth } from "../../parts/text-width";
import { Checks } from "./Checks";
import { Drawing, Picture, Wiped } from "./Drawing";
import { Notes } from "./Notes";
import { type Goal, LEVEL, nameOf, placeOf, useProgress, useTitle } from "./notebook";
import { BOARD } from "./notebook-art";
import type { PageProps } from "./page";
import { Plate } from "./Plate";
import { Stamp } from "./Stamp";
import type { Shown, View } from "./view";

const PAGE = { width: 1920, height: 1080 };
const PAPER = { width: 355, height: 410 };
const PHOTO = { width: 251, height: 231 };
const GOAL_PAPER = { width: 490, height: 530 };
const GOAL_PHOTO = { width: 378, height: 326 };
/** With conditions written under it. */
const GOAL_PHOTO_CHECKED = { width: 378, height: 258 };
/** The photos' middles, and the pins that hold them. */
const PLACES = [
  { x: 250, y: 300, pin: { x: 242, y: 147 } },
  { x: 565, y: 360, pin: { x: 573, y: 207 } },
  { x: 265, y: 770, pin: { x: 276, y: 617 } },
  { x: 1355, y: 360, pin: { x: 1344, y: 207 } },
  { x: 1670, y: 300, pin: { x: 1678, y: 147 } },
  { x: 1655, y: 770, pin: { x: 1647, y: 617 } },
];
const NAIL = { x: 960, y: 117 };
/** The photos under the yarn that holds the others. */
const UNDER = [2, 5, 0, 4];
const OVER = [1, 3];
const LETTERS = { title: 44, line: 30, label: 32, notes: 31, stamp: 38 };
const ROOM = { goal: 378, label: 271, stamp: 190, head: 750, seal: 260 };
/** Between the name and its place on the card, and the least the name keeps. */
const GAP = 28;
const NAME_SHARE = 0.55;
const NOTES = { width: 756, height: 232 };
const THERE = { opens: 1.9, picks: 0.6 };

export const boardPlaces = (goal: Goal) => PLACES.slice(0, goal.entries.length);

function GoalPhoto({ goal }: { goal: Goal }) {
  const map = useSetting("notebook.map") ?? "";
  const { parts } = useProgress(goal);
  const checked = goal.conditions.length > 0;
  return (
    <div className={`board-goal ${checked ? "checked" : ""}`}>
      <div className="board-falls slot-0">
        <div className="board-goal-paper">
          <Plate name="photo_big" size={GOAL_PAPER} />
        </div>
        <div className="board-goal-picture">
          <Picture
            reference={goal.picture || map}
            room={checked ? GOAL_PHOTO_CHECKED : GOAL_PHOTO}
            cover
          />
        </div>
        <div className="notebook-title board-goal-name">
          <FitText text={useTitle(goal)} room={ROOM.goal} size={LETTERS.title} held="center" />
        </div>
        <div className="notebook-line board-goal-count">
          <FitText text={parts.join(" · ")} room={ROOM.goal} size={LETTERS.line} held="center" />
        </div>
        <Checks
          of={goal.conditions}
          room={ROOM.goal}
          size={LETTERS.line}
          look="board-checks"
          stacked
        />
      </div>
    </div>
  );
}

function Photo({ shown, at, onPick }: { shown: Shown; at: number; onPick: () => void }) {
  const { goal, chosen, before, news } = shown;
  const entry = goal.entries[at];
  const name = useText(entry ? nameOf(entry) : "");
  if (!entry) return null;
  const on = at === chosen;
  const was = on ? before : undefined;
  return (
    <div className={`board-photo place-${at} ${on ? "on" : ""}`} onClick={onPick}>
      <div className={`board-falls slot-${at + 1}`}>
        <div className={`board-swings pace-${at % 3}`}>
          <div
            key={was === undefined ? "" : "knock"}
            className={`board-in ${was === undefined ? "" : "board-knock"}`}
          >
            <div className="board-paper">
              <Plate name="photo" size={PAPER} />
            </div>
            <div className={`board-picture ${entry.level === LEVEL.rumour ? "pencil" : ""}`}>
              <Drawing of={entry} kinds={BOARD} room={PHOTO} cover before={was} />
              {was !== undefined && entry.level === LEVEL.task && <div className="board-flash" />}
            </div>
            {entry.level === LEVEL.nothing && <div className="notebook-ask board-ask">?</div>}
            <div className="board-frame" />
            {entry.level === LEVEL.nothing ? (
              <div className="notebook-blank board-blank" />
            ) : (
              <div className="notebook-line board-name">
                <FitText text={name} room={ROOM.label} size={LETTERS.label} held="center" />
              </div>
            )}
            {entry.level === LEVEL.done && (
              <Stamp
                text={goal.stamp}
                size={LETTERS.line}
                room={ROOM.stamp}
                look="board-stamp"
                hits={was !== undefined}
              />
            )}
            {news.has(at) && <div className="notebook-news" />}
          </div>
        </div>
      </div>
    </div>
  );
}

/** A spark that runs along the yarn to the chosen photo's pin. */
function Spark({ to }: { to: number }) {
  const [there, setThere] = useState(false);
  useEffect(() => setThere(true), []);
  const { x, y } = (there ? PLACES[to]?.pin : undefined) ?? NAIL;
  return (
    <div className="board-spark-across" style={{ transform: `translateX(${x}px)` }}>
      <div className="board-spark-down" style={{ transform: `translateY(${y}px)` }}>
        <div className="board-spark" />
      </div>
    </div>
  );
}

function Card({ view }: { view: View }) {
  const { goal, chosen, before, opens } = view;
  const entry = goal.entries[chosen];
  const name = useText(entry ? nameOf(entry) : "");
  const place = useText(entry ? placeOf(entry) : "");
  if (!entry) return null;
  const done = entry.level === LEVEL.done;
  const room = ROOM.head - (done ? ROOM.seal : 0);
  const wide = place === "" ? room : room * NAME_SHARE;
  const taken = Math.min(wide, textWidth(name) * LETTERS.title);
  return (
    <>
      <Wiped on>
        <div className="notebook-title board-card-name">
          <FitText text={name} room={wide} size={LETTERS.title} />
        </div>
        <div className="notebook-line board-card-place" style={{ left: taken + GAP }}>
          <FitText text={place} room={room - taken - GAP} size={LETTERS.line} />
        </div>
      </Wiped>
      <div className="board-notes">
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
          look="board-seal"
          hits={before !== undefined}
        />
      )}
    </>
  );
}

/** The notebook as a cork board: a photo for each entry, tied with yarn to the goal's in the middle. */
export function Board({ view, onPick }: PageProps) {
  const { goal, chosen, opens, turn } = view;
  const photo = (at: number) => (
    <Photo key={`${goal.number}-${at}`} shown={view} at={at} onPick={() => onPick(at)} />
  );
  return (
    <div className={`board ${opens ? "opens" : ""}`}>
      <Plate name="board" size={PAGE} />
      <GoalPhoto key={goal.number} goal={goal} />
      {UNDER.map(photo)}
      <Plate name="yarn_back" size={PAGE} look="board-yarn" />
      {OVER.map(photo)}
      <Plate name="yarn_front" size={PAGE} look="board-yarn" />
      {!opens && turn > 0 && <Spark key={`spark-${turn}`} to={chosen} />}
      <div key={turn} className="board-card">
        <Card view={view} />
      </div>
    </div>
  );
}
