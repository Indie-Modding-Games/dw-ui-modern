import { useEffect, useState } from "react";
import { useSetting } from "../../contract/game";
import { type Places, usePlaces } from "../../contract/places";
import { useText } from "../../contract/text";
import { FitText } from "../../parts/FitText";
import { useStepFrom } from "../../parts/use-ring";
import type { RowFocus } from "../../parts/use-rows";
import { OnlineIcon } from "../online/OnlineIcon";
import { Caption, Choices, Stepper } from "./Controls";
import { timeOf } from "./facts";
import { AGES, toCup, toDay, toHour } from "./jumps";
import { useKept } from "./kept";
import type { PageProps } from "./page";
import { dayChoices, hourChoice, nextHour, speedChoices } from "./QuickPage";
import { useCupWords } from "./use-cup-words";
import { useDate } from "./use-date";

const CALENDAR = 520;
const CROWN = { day: 26, line: 20, gap: 8 };
const SIDE = 332;
const YEAR = 220;
const AGES_NAME = 192;
const SWITCH = 104;
const dayId = (day: number) => `day-${day}`;

interface DayProps {
  day: number;
  today: boolean;
  cup: boolean;
  open: boolean;
  focus: RowFocus;
  onChoose: () => void;
}

function Day({ day, today, cup, open, focus, onChoose }: DayProps) {
  return (
    <button className={`dev-day ${today ? "today" : ""}`} {...focus} onClick={onChoose}>
      <span>{day}</span>
      {cup && (
        <div className={`dev-crown ${open ? "" : "closed"}`}>
          <OnlineIcon name="crown" size={CROWN.day} />
        </div>
      )}
    </button>
  );
}

/** What the day under the focus has. */
function About({ day, cups }: { day: number; cups: Places }) {
  const can = useSetting("dev_menu.can_jump") === true;
  const cup = cups.text(`${day}`);
  const named = useText("dev_menu.day_number", { day });
  const text = useText(
    can ? (cup === "" ? "dev_menu.day_plain" : "dev_menu.day_cup") : "dev_menu.no_jump",
    { day: named, cup: useText(cup) },
  );
  return (
    <div className="dev-about">
      <FitText text={text} room={CALENDAR} size={18} />
    </div>
  );
}

function Calendar({ rows, asks, looked }: Omit<PageProps, "entry"> & { looked: number }) {
  const days = useSetting("dev_menu.days_per_year") ?? 0;
  const { day: today, year } = useDate();
  const cups = usePlaces("dev_menu.days.<n>.cup");
  const open = usePlaces("dev_menu.days.<n>.open");
  const all = Array.from({ length: days }, (_, at) => at + 1);
  const closed = all.some((day) => cups.text(`${day}`) !== "" && !open.on(`${day}`));
  return (
    <div className="dev-calendar">
      <div className="dev-line">
        <Caption words={{ key: "collections.goal.year" }} width={CALENDAR - YEAR} />
        <Stepper
          id="year"
          value={`${year}`}
          width={YEAR}
          rows={rows}
          onStep={(by) => year + by > 0 && toDay(asks, year + by, today)}
        />
      </div>
      <div className="dev-days">
        {all.map((day) => (
          <Day
            key={day}
            day={day}
            today={day === today}
            cup={cups.text(`${day}`) !== ""}
            open={open.on(`${day}`)}
            focus={rows.row(dayId(day))}
            onChoose={() => toDay(asks, year, day)}
          />
        ))}
      </div>
      <About day={looked || today} cups={cups} />
      {closed && (
        <div className="dev-about">
          <div className="dev-crown closed">
            <OnlineIcon name="crown" size={CROWN.line} />
          </div>
          <Caption words={{ key: "dev_menu.crowns" }} width={CALENDAR - CROWN.line - CROWN.gap} />
        </div>
      )}
    </div>
  );
}

function AgesSwitch({ rows }: Pick<PageProps, "rows">) {
  const [ages, setAges] = useKept<boolean>(AGES, false);
  return (
    <button
      className={`dev-row dev-ages ${ages ? "on" : ""}`}
      {...rows.row(AGES)}
      onClick={() => setAges(!ages)}
    >
      <Caption words={{ key: "dev_menu.ages" }} width={AGES_NAME} />
      <Caption
        words={{ key: ages ? "dev_menu.on" : "dev_menu.off" }}
        width={SWITCH}
        held="center"
      />
    </button>
  );
}

/** The days of the year with their cups, and the hour. */
export function TimePage({ rows, asks, entry }: PageProps) {
  const { day, year, date, time } = useDate();
  const can = useSetting("dev_menu.can_jump") === true;
  const speed = useSetting("dev_menu.clock_speed") ?? 1;
  const cup = useCupWords();
  // After a jump, the day of the game until the focus moves again.
  const [looked, setLooked] = useState(0);
  useEffect(() => setLooked(0), [day, year]);
  useEffect(() => {
    const [, at] = rows.focused.split("day-");
    if (Number(at) > 0) setLooked(Number(at));
  }, [rows.focused]);
  entry.current = () => dayId(Math.max(1, day));
  useStepFrom(rows, (step, from) => {
    if (from !== "year" || (step !== "left" && step !== "right")) return;
    rows.focus("year");
    const next = year + (step === "left" ? -1 : 1);
    if (next > 0) toDay(asks, next, day);
  });
  return (
    <div className="dev-page dev-time">
      <Calendar rows={rows} asks={asks} looked={looked} />
      <div className="dev-clock">
        <div className="dev-line">
          <Caption words={{ key: "dev_menu.day" }} width={SIDE / 2} />
          <Caption words={date} width={SIDE / 2} big held="right" />
        </div>
        <Choices of={dayChoices(asks, can)} width={SIDE} rows={rows} />
        <Choices
          of={[{ id: "cup", words: cup.words, onPress: () => toCup(asks), off: !cup.any || !can }]}
          width={SIDE}
          rows={rows}
        />
        <div className="dev-line">
          <Caption words={{ key: "dev_menu.hour" }} width={SIDE / 2} />
          <Caption
            words={{ plain: timeOf(time.hour, time.minute) }}
            width={SIDE / 2}
            big
            held="right"
          />
        </div>
        <Choices
          of={(["dawn", "morning", "noon"] as const).map((name) => hourChoice(asks, name))}
          width={SIDE}
          rows={rows}
        />
        <Choices
          of={[hourChoice(asks, "dusk"), hourChoice(asks, "night"), nextHour(asks)]}
          width={SIDE}
          rows={rows}
        />
        <div className="dev-line">
          <Caption words={{ key: "dev_menu.clock" }} width={SIDE} />
        </div>
        <Choices of={speedChoices(asks, speed)} width={SIDE} rows={rows} />
        <AgesSwitch rows={rows} />
      </div>
    </div>
  );
}
