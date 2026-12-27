import { Fragment, memo } from "react";
import glowChosen from "../../assets/calendar/glow_chosen.png";
import glowToday from "../../assets/calendar/glow_today.png";
import { OutlinedText } from "../../parts/OutlinedText";
import { Cut, usePicture } from "../../parts/Sprite";
import { cellOf, EMBLEMS, LOCK, PAST, pastOf, type Season, TODAY, todayOf } from "./calendar-art";
import { Emblem, gradeLook } from "./CupMark";
import { type Cup, cupsOn, GRADES, type Year } from "./cups";

const COLUMNS = 6;
/** Where the first slab is and how far it is from one to the next, in units of the page. */
const FIRST = { left: 122, top: 186 };
const STEP = { across: 172, down: 130 };
/** A day that has two special cups shows them smaller, side by side. */
const PAIR = 2;

const placeOf = (day: number) => ({
  left: FIRST.left + ((day - 1) % COLUMNS) * STEP.across,
  top: FIRST.top + Math.floor((day - 1) / COLUMNS) * STEP.down,
});

const PastSlabs = memo(function PastSlabs({ season, before }: { season: Season; before: number }) {
  const picture = usePicture(pastOf(season));
  if (!picture) return null;
  return Array.from({ length: before - 1 }, (_, at) => (
    <div key={at} className="calendar-day" style={placeOf(at + 1)}>
      <Cut of={picture} rect={cellOf(at, PAST)} look="calendar-slab" />
    </div>
  ));
});

interface SlabsProps {
  season: Season;
  today: number;
  day: number;
  still: boolean;
}

/** The slabs that are not of the ground's own colour: the days gone by, today's, and the light of the chosen one. */
export function Slabs({ season, today, day, still }: SlabsProps) {
  const picture = usePicture(todayOf(season));
  return (
    <>
      <PastSlabs season={season} before={today} />
      <div className="calendar-day" style={placeOf(today)}>
        {picture && <Cut of={picture} rect={cellOf(today - 1, TODAY)} look="calendar-today-slab" />}
        <img className={`calendar-light ${still ? "" : "calendar-breathes"}`} src={glowToday} />
      </div>
      {day !== today && (
        <div className="calendar-day" style={placeOf(day)}>
          <img className="calendar-light" src={glowChosen} />
        </div>
      )}
    </>
  );
}

function SlabEmblem({ cup, look }: { cup: Cup; look: string }) {
  return (
    <div className={`calendar-emblem ${look}`}>
      <Emblem of={cup.emblem} sheet={EMBLEMS} look="calendar-picture" />
      {cup.shut && <Emblem of={LOCK} sheet={EMBLEMS} look="calendar-lock" />}
      {!cup.known && <OutlinedText text="?" line={2.5} look="calendar-riddle" />}
    </div>
  );
}

interface DayProps {
  day: number;
  past: boolean;
  cups: readonly Cup[];
  onPick: (day: number) => void;
}

/** What stands on a day's slab: its number, its emblems and the letters of its classes. */
const Day = memo(function Day({ day, past, cups, onPick }: DayProps) {
  const special = cups.filter((cup) => !cup.grade).slice(0, PAIR);
  const looks = special.length === PAIR ? ["pair first", "pair second"] : [""];
  return (
    <div
      className={`calendar-day ${past ? "past" : ""}`}
      style={placeOf(day)}
      onClick={() => onPick(day)}
    >
      {special.map((cup, at) => (
        <SlabEmblem key={cup.row} cup={cup} look={looks[at] ?? ""} />
      ))}
      <OutlinedText text={`${day}`} line={2.5} look="calendar-number" />
      {cups.map((cup) =>
        cup.grade ? (
          <div key={cup.row} className={`calendar-letter-place at-${GRADES.indexOf(cup.grade)}`}>
            <OutlinedText text={cup.grade} line={1.4} look={`calendar-letter ${gradeLook(cup)}`} />
          </div>
        ) : null,
      )}
    </div>
  );
});

const CORNERS = ["left top", "right top", "left bottom", "right bottom"];

interface DaysProps {
  year: Year;
  day: number;
  onPick: (day: number) => void;
}

export function Days({ year, day, onPick }: DaysProps) {
  return (
    <>
      {year.days.map((_, at) => (
        <Day
          key={at}
          day={at + 1}
          past={at + 1 < year.today}
          cups={cupsOn(year, at + 1)}
          onPick={onPick}
        />
      ))}
      <div className="calendar-day calendar-chosen" style={placeOf(day)}>
        {CORNERS.map((corner) => (
          <Fragment key={corner}>
            <div className={`calendar-corner across ${corner}`} />
            <div className={`calendar-corner down ${corner}`} />
          </Fragment>
        ))}
      </div>
    </>
  );
}
