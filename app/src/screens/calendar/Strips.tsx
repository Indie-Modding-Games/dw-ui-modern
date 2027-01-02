import { useSetting } from "../../contract/game";
import { useText } from "../../contract/text";
import { useTouch } from "../../contract/touch";
import { FitText } from "../../parts/FitText";
import { PageKeys } from "../../parts/PageKeys";
import { CupMark } from "./CupMark";
import { cupsOn, dayAfter, daysUntil, useCupNames, useWhen, type Year } from "./cups";
import { STRIP_SIZE } from "./touch-size";

const LINE = 26;
const HEADING = 30;
const MARK = 36;
const MOST_MARKS = 8;
/** What a strip keeps clear at its sides and between its texts, in units of the page. */
const MARGINS = 48;
const WIDTHS = { today: 382, tomorrow: 334, signed: 456 };
/** How much of its strip the word before the entered cup may take. */
const SIGNED_SHARE = 0.35;

function useStripSize(): number {
  return useTouch() ? STRIP_SIZE : 1;
}

function DayStrip({ year, name, day }: { year: Year; name: "today" | "tomorrow"; day: number }) {
  const size = useStripSize();
  const held = cupsOn(year, day).slice(0, MOST_MARKS);
  return (
    <div className={`calendar-plate calendar-strip ${name}`}>
      <div className="calendar-heading calendar-strip-name">
        <FitText
          text={useText(`collections.${name}`)}
          room={WIDTHS[name] - (MARGINS + MARK * held.length) * size}
          size={HEADING * size}
        />
      </div>
      <div className="calendar-marks">
        {held.map((cup) => (
          <div key={cup.row} className="calendar-mark">
            <CupMark cup={cup} />
          </div>
        ))}
      </div>
    </div>
  );
}

function EntryStrip({ year }: { year: Year }) {
  const size = useStripSize();
  const signed = useSetting("calendar.signed") ?? -1;
  const day = useSetting("calendar.signed_day") ?? 0;
  const cup = signed < 0 ? undefined : cupsOn(year, day).find(({ row }) => row === signed);
  const [name] = useCupNames(cup ? [cup] : []);
  const when = useWhen(daysUntil(year, day));
  const nobody = useText("calendar.nobody");
  const room = WIDTHS.signed - MARGINS * size;
  return (
    <div className="calendar-plate calendar-strip signed">
      <div className="calendar-heading calendar-strip-name">
        <FitText
          text={useText("calendar.signed")}
          room={room * SIGNED_SHARE}
          size={HEADING * size}
        />
      </div>
      <div className="calendar-line calendar-signed-cup">
        <FitText
          text={cup ? `${name} · ${when}` : nobody}
          room={room * (1 - SIGNED_SHARE)}
          size={LINE * size}
          held="right"
        />
      </div>
    </div>
  );
}

const DAY_KEYS = ["move_up", "move_left", "move_down", "move_right"];
const HINTS = [
  { keys: DAY_KEYS, text: "calendar.key_day" },
  { keys: ["tab_previous", "tab_next"], text: "calendar.key_cup" },
  { keys: ["cancel"], text: "calendar.back" },
];
const HINT_ROOM = 528;

/** Along the foot: today's and tomorrow's cups, the partner's entry and the keys. */
export function Strips({ year }: { year: Year }) {
  const touch = useTouch();
  return (
    <>
      <DayStrip year={year} name="today" day={year.today} />
      <DayStrip year={year} name="tomorrow" day={dayAfter(year, year.today, 1)} />
      <EntryStrip year={year} />
      {!touch && (
        <div className="calendar-plate calendar-strip keys">
          <PageKeys hints={HINTS} room={HINT_ROOM} size={LINE} />
        </div>
      )}
    </>
  );
}
