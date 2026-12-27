import { useCallback, useState } from "react";
import { closeScreen, useSetting, useStep } from "../../contract/game";
import { type Room, useWindow } from "../../contract/safe-area";
import { useText } from "../../contract/text";
import { useTouch } from "../../contract/touch";
import { FitText } from "../../parts/FitText";
import { useSourceOr } from "../../parts/Sprite";
import "../../styles/calendar.css";
import { groundOf, seasonOf } from "./calendar-art";
import { CupCard } from "./CupCard";
import { cupsOn, dayAfter, firstCup, useYear } from "./cups";
import { Drift, Glints } from "./Drift";
import { Days, Slabs } from "./Slabs";
import { Strips } from "./Strips";
import { SIDE_SIZE } from "./touch-size";

/** The page and its picture, in units of its own. */
const PAGE = { width: 1832, height: 997 };
const PICTURE = { width: 2340, height: 1150 };
/** How far the picture goes on to the left of the page. */
const BLEED = 254;
/** What a finger's bigger plates reach to, and the room kept after them. */
const TOUCH_ACROSS = 1926;
/** A window wider than this for its height has dark sides. */
const WIDEST = 2.4;
const COLUMNS = 6;
const STEPS: Readonly<Record<string, number>> = { left: -1, right: 1, up: -COLUMNS, down: COLUMNS };

/** Where the page stands and how many dp a unit of it takes: it covers the window with its picture. */
function placeOf({ width, height }: Room, touch: boolean) {
  const seen = Math.min(width, height * WIDEST);
  const across = touch ? TOUCH_ACROSS : PAGE.width;
  const unit = Math.max(Math.min(seen / across, height / PAGE.height), seen / PICTURE.width);
  const spare = (seen / unit - across) / 2;
  const left = touch ? Math.max(0, Math.min(BLEED, spare)) : spare;
  const below = height / unit;
  const top =
    below < PAGE.height ? (below - PAGE.height) / 2 : Math.max(0, (below - PICTURE.height) / 2);
  return { left: left * unit + (width - seen) / 2, top: top * unit, transform: `scale(${unit})` };
}

const close = () => closeScreen("calendar");

function Head() {
  const touch = useTouch();
  const season = useSetting("season") ?? "";
  const date = useText("calendar.date", {
    year: useSetting("hud.clock.year") ?? 1,
    day: useSetting("hud.clock.day") ?? 1,
  });
  const seasonName = useText(season === "" ? "" : `pause_menu.season.${season}`);
  const size = touch ? SIDE_SIZE : 1;
  return (
    <div className="calendar-plate calendar-head">
      <div className="calendar-heading calendar-title">{useText("calendar.title")}</div>
      <div className="calendar-line calendar-date">
        <FitText
          text={season === "" ? date : `${date} · ${seasonName}`}
          room={(touch ? 480 : 504) * size}
          size={26 * size}
        />
      </div>
      {touch && (
        <div className="calendar-close" onClick={close}>
          <span className="calendar-stroke rise" />
          <span className="calendar-stroke fall" />
        </div>
      )}
    </div>
  );
}

/** The year's cups on the slabs of the arena's floor, a day each. It opens on today. */
export function Calendar() {
  const year = useYear();
  const touch = useTouch();
  const window = useWindow();
  const season = seasonOf(useSetting("season"));
  const ground = useSourceOr(groundOf(season), "");
  const still = useSetting("reduced_motion") === true;
  const lean = useSetting("graphics_preset") === "performance" || touch;
  const [day, setDay] = useState(year.today);
  /** The cup the player chose on this day; until then the day's own first one. */
  const [chosen, setChosen] = useState<number | null>(null);
  const held = cupsOn(year, day);
  const cup = Math.min(chosen ?? firstCup(held), Math.max(0, held.length - 1));

  const pickDay = useCallback((picked: number) => {
    setDay(picked);
    setChosen(null);
  }, []);
  useStep((step) => {
    const ahead = STEPS[step];
    if (ahead) pickDay(dayAfter(year, day, ahead));
    else if (step === "cancel" || step === "menu") close();
    else if (held.length > 1 && step === "tab_next") setChosen((cup + 1) % held.length);
    else if (held.length > 1 && step === "tab_previous")
      setChosen((cup - 1 + held.length) % held.length);
  });

  if (!window || ground === null) return <div className="calendar" />;
  return (
    <div className="calendar">
      <div className={`calendar-page ${touch ? "touch" : ""}`} style={placeOf(window, touch)}>
        {ground !== "" && <img className="calendar-ground" src={ground} />}
        {!still && <Glints lean={lean} />}
        <Slabs season={season} today={year.today} day={day} still={still} />
        <Days year={year} day={day} onPick={pickDay} />
        {!still && <Drift season={season} lean={lean} />}
        <div className="calendar-side">
          <Head />
          <CupCard year={year} day={day} chosen={cup} onPick={setChosen} />
        </div>
        <Strips year={year} />
      </div>
    </div>
  );
}
