import { type Control, useControls, useSetting } from "../../contract/game";
import { useText, useTexts } from "../../contract/text";
import { useTouch } from "../../contract/touch";
import { FitText } from "../../parts/FitText";
import { isShortened } from "../../parts/FlatKey";
import { capOf } from "../../parts/key-art";
import { KeyFace } from "../../parts/KeyFace";
import { usePicture } from "../../parts/Sprite";
import { boldWidth, textWidth } from "../../parts/text-width";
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
          bold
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
          bold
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
const CUP_KEYS = ["tab_previous", "tab_next"];
const HINTS = [
  { keys: DAY_KEYS, text: "calendar.key_day" },
  { keys: CUP_KEYS, text: "calendar.key_cup" },
  { keys: ["cancel"], text: "calendar.back" },
];
const ACTIONS = HINTS.flatMap(({ keys }) => keys);
/** The room of the hints, and the measures of a key and of what is round it, in letters. */
const HINT_ROOM = 520;
const KEY = { least: 1.25, sides: 0.5, after: 0.12 };
const SAYS = 0.3;
const AFTER_HINT = 0.6;

function KeyCap({ of: control }: { of: Control }) {
  const shortened = isShortened(control);
  const { text, sign } = capOf(control);
  const picture = usePicture(shortened ? sign : "");
  return (
    <span className="calendar-key">
      {shortened ? (
        <>
          {text || (!picture && control.label)}
          {picture && <img className="cap-sign" src={picture.src} />}
        </>
      ) : (
        <KeyFace of={control} />
      )}
    </span>
  );
}

function keyWidth(control: Control): number {
  const { text, sign } = isShortened(control) ? capOf(control) : { text: control.label, sign: "" };
  return Math.max(KEY.least, boldWidth(text) + (sign ? 1 : 0) + KEY.sides) + KEY.after;
}

/** The keys of a hint; a stick or a cross that has all of its ways is told once. */
const onceEach = (controls: readonly Control[]): Control[] =>
  controls.filter(
    (control, at) => at === 0 || control.label !== controls[0]?.label || control.label === "",
  );

function Keys() {
  const controls = useControls(ACTIONS);
  const texts = useTexts(HINTS.map(({ text }) => text));
  if (controls.length < ACTIONS.length) return null;
  let from = 0;
  const hints = HINTS.map(({ keys }, at) => {
    const own = onceEach(controls.slice(from, from + keys.length));
    from += keys.length;
    return { own, text: texts[at] ?? "" };
  });
  const letters = hints.reduce(
    (sum, { own, text }) =>
      sum + own.reduce((all, key) => all + keyWidth(key), 0) + SAYS + textWidth(text) + AFTER_HINT,
    -AFTER_HINT,
  );
  const fontSize = Math.min(LINE, HINT_ROOM / letters);
  return (
    <div className="calendar-plate calendar-strip keys">
      <div className="calendar-hints" style={{ fontSize }}>
        {hints.map(({ own, text }, at) => (
          <div key={at} className={`calendar-hint ${at === hints.length - 1 ? "last" : ""}`}>
            {own.map((control, key) => (
              <KeyCap key={key} of={control} />
            ))}
            <span className="calendar-says">{text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Along the foot: today's and tomorrow's cups, the partner's entry and the keys. */
export function Strips({ year }: { year: Year }) {
  const touch = useTouch();
  return (
    <>
      <DayStrip year={year} name="today" day={year.today} />
      <DayStrip year={year} name="tomorrow" day={dayAfter(year, year.today, 1)} />
      <EntryStrip year={year} />
      {!touch && <Keys />}
    </>
  );
}
