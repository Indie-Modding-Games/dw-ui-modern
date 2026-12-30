import type { ReactNode } from "react";
import { useText } from "../../contract/text";
import { FitText } from "../../parts/FitText";
import { useSourceOr } from "../../parts/Sprite";
import { Checks } from "./Checks";
import { Drawing, Picture, Wiped } from "./Drawing";
import { Notes } from "./Notes";
import { type Goal, LEVEL, nameOf, placeOf, useProgress, useTitle } from "./notebook";
import { art, BOOK, drawingOf } from "./notebook-art";
import type { PageProps } from "./page";
import { Plate } from "./Plate";
import { Stamp } from "./Stamp";
import type { Shown, View } from "./view";

const SIDE = { width: 960, height: 1080 };
/** Steps in which the shadow at the edge of the right page's picture fades, for a window wider than the page. */
const FADE = [0.85, 0.7, 0.55, 0.4, 0.28, 0.18, 0.1, 0.04];
const FADE_STEP = 10;
const ENTRY = { width: 208, height: 208 };
const SCENE = { width: 770, height: 430 };
const DRAWING = { width: 610, height: 430 };
const NOTES = { width: 735, height: 320 };
const COLUMNS = 3;
/** The place of the first entry, and the way to the next ones; lower under the conditions of a goal. */
const ENTRIES = { left: 145, across: 272 };
const ROWS = { top: 250, down: 334 };
const ROWS_CHECKED = { top: 316, down: 318 };
const LETTERS = { title: 46, line: 30, notes: 34, stamp: 44 };
const ROOM = { title: 740, label: 248, stamp: 222, seal: 320 };
/** In how many seconds a page is there, and how much later its hint is written. */
const THERE = { opens: 2.2, turns: 0.9 };

export const bookPlaces = (goal: Goal) => {
  const rows = goal.conditions.length > 0 ? ROWS_CHECKED : ROWS;
  return goal.entries.map((_, at) => ({
    x: ENTRIES.left + (at % COLUMNS) * ENTRIES.across,
    y: rows.top + Math.floor(at / COLUMNS) * rows.down,
  }));
};

function Heading({ goal }: { goal: Goal }) {
  const { parts, share } = useProgress(goal);
  const { conditions } = goal;
  return (
    <div className={`book-head ${conditions.length > 0 ? "checked" : ""}`}>
      <div className="notebook-title book-goal">
        <FitText text={useTitle(goal)} room={ROOM.title} size={LETTERS.title} />
      </div>
      <div className="notebook-line book-progress">
        <FitText text={parts.join(" · ")} room={ROOM.title} size={LETTERS.line} />
      </div>
      <Checks of={conditions} room={ROOM.title} size={LETTERS.line} look="book-checks" stacked />
      <div className="notebook-meter book-meter">
        <div className="notebook-meter-fill" style={{ width: `${share * 100}%` }} />
      </div>
    </div>
  );
}

function EntryButton({ shown, at, onPick }: { shown: Shown; at: number; onPick?: () => void }) {
  const { goal, chosen, before, news } = shown;
  const entry = goal.entries[at];
  const place = bookPlaces(goal)[at];
  const name = useText(entry ? nameOf(entry) : "");
  if (!entry || !place) return null;
  const on = at === chosen;
  const was = on ? before : undefined;
  return (
    <div
      className={`book-entry ${on ? "on" : ""}`}
      style={{ left: place.x, top: place.y }}
      onClick={onPick}
    >
      <div className="notebook-ring" />
      <div className="book-entry-picture">
        <Drawing of={entry} kinds={BOOK} room={ENTRY} before={was} />
      </div>
      {entry.level === LEVEL.nothing && <div className="notebook-ask book-entry-ask">?</div>}
      {entry.level === LEVEL.nothing ? (
        <div className="notebook-blank book-blank" />
      ) : (
        <div className="notebook-line book-entry-name">
          <FitText text={name} room={ROOM.label} size={LETTERS.line} held="center" />
        </div>
      )}
      {entry.level === LEVEL.done && (
        <Stamp
          text={goal.stamp}
          size={LETTERS.line}
          room={ROOM.stamp}
          look="book-entry-stamp"
          hits={was !== undefined}
        />
      )}
      {news.has(at) && <div className="notebook-news" />}
    </div>
  );
}

function LeftPage({ shown, onPick }: { shown: Shown; onPick?: (at: number) => void }) {
  return (
    <div className="book-side">
      <Plate name="page_left" size={SIDE} />
      <Heading goal={shown.goal} />
      {shown.goal.entries.map((_, at) => (
        <EntryButton key={at} shown={shown} at={at} onPick={onPick && (() => onPick(at))} />
      ))}
    </div>
  );
}

function EdgeShadow() {
  const src = useSourceOr(art("page_right"), "");
  if (!src) return null;
  return FADE.map((opacity, at) => (
    <img
      key={at}
      className="book-edge"
      src={src}
      style={{
        left: SIDE.width + at * FADE_STEP,
        width: FADE_STEP,
        height: SIDE.height,
        opacity,
        objectViewBox: `xywh(${SIDE.width - 2}px 0px 2px ${SIDE.height}px)`,
      }}
    />
  ));
}

/** The chosen entry; `writes` is in how many seconds its new hint is written, for a page the player opens now. */
function RightPage({ shown, writes }: { shown: Shown; writes?: number }) {
  const { goal, chosen } = shown;
  const entry = goal.entries[chosen];
  const before = writes === undefined ? undefined : shown.before;
  const name = useText(entry ? nameOf(entry) : "");
  const place = useText(entry ? placeOf(entry) : "");
  const isThere = (level: number) => before !== undefined && before < level;
  return (
    <div className="book-side right">
      <Plate name="page_right" size={SIDE} />
      <EdgeShadow />
      {entry && (
        <>
          <div className="notebook-title book-name">
            <Wiped on={isThere(LEVEL.task) && entry.level >= LEVEL.task}>
              <FitText text={name} room={ROOM.title} size={LETTERS.title} />
            </Wiped>
          </div>
          <div className="notebook-line book-place">
            <Wiped on={isThere(LEVEL.place) && entry.level >= LEVEL.place}>
              <FitText text={place} room={ROOM.title} size={LETTERS.line} />
            </Wiped>
          </div>
          {entry.place !== "" && (
            <div className={`book-scene ${isThere(LEVEL.place) ? "notebook-bloom" : ""}`}>
              <Picture reference={drawingOf(entry.drawing, "acu")} room={SCENE} cover />
              <div className="notebook-tape book-tape" />
              <div className="notebook-tape book-tape other" />
            </div>
          )}
          <div className="book-drawing">
            <Drawing of={entry} kinds={BOOK} room={DRAWING} before={before} />
          </div>
          {entry.level === LEVEL.nothing && <div className="notebook-ask book-nobody">?</div>}
          <div className="book-notes">
            <Notes
              of={entry}
              room={NOTES}
              size={LETTERS.notes}
              writes={before === undefined || entry.level > LEVEL.task ? undefined : writes}
            />
          </div>
          {entry.level === LEVEL.done && (
            <Stamp
              text={goal.stamp}
              size={LETTERS.stamp}
              room={ROOM.seal}
              look="book-seal"
              hits={before !== undefined}
            />
          )}
        </>
      )}
    </div>
  );
}

/** One side of the leaf that turns, darker the more it stands. */
function Leaf({ way, children }: { way: string; children: ReactNode }) {
  return (
    <div className={`book-leaf ${way}`}>
      {children}
      <div className="book-shade" />
    </div>
  );
}

/** The left page folds on the right one or the other way round, with what was written on both. */
function Turning({ view, last, writes }: { view: View; last: Shown; writes: number }) {
  const other = last.goal.number !== view.goal.number;
  if (view.back) {
    return (
      <>
        <Leaf way="left folds">
          <LeftPage shown={other ? last : view} />
        </Leaf>
        <Leaf way="right unfolds">
          <RightPage shown={view} writes={writes} />
        </Leaf>
      </>
    );
  }
  return (
    <>
      <Leaf way="right folds">
        <RightPage shown={last} />
      </Leaf>
      <Leaf way="left unfolds">
        <LeftPage shown={view} />
      </Leaf>
    </>
  );
}

/** The notebook as a book: the goal's entries on the left page and the chosen one on the right. */
export function Book({ view, onPick }: PageProps) {
  const { opens, last } = view;
  const writes = opens ? THERE.opens : THERE.turns;
  const under = last && view.back ? last : view;
  const left = last && !view.back && last.goal.number !== view.goal.number ? last : view;
  return (
    <div className={`book ${opens ? "opens" : ""}`}>
      <div className="book-left">
        <LeftPage shown={left} onPick={onPick} />
      </div>
      <div className="book-right">
        <RightPage key={view.turn} shown={under} writes={under === view ? writes : undefined} />
      </div>
      {last && <Turning key={`leaf-${view.turn}`} view={view} last={last} writes={writes} />}
      {opens && (
        <>
          <Leaf way="left unfolds late">
            <LeftPage shown={view} />
          </Leaf>
          <Leaf way="right folds late">
            <Plate name="cover" size={SIDE} />
          </Leaf>
        </>
      )}
    </div>
  );
}
