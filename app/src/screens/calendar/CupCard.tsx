import { useText } from "../../contract/text";
import { useTouch } from "../../contract/touch";
import { FitText } from "../../parts/FitText";
import { type Picture as BannerPicture, usePicture } from "../../parts/Sprite";
import { LARGE, LOCK, NO_CUPS } from "./calendar-art";
import { CupMark, Emblem } from "./CupMark";
import {
  type Cup,
  cupsOn,
  daysOf,
  daysUntil,
  type Fact,
  useCupNames,
  useFacts,
  useWhen,
  type Year,
} from "./cups";
import { SIDE_SIZE } from "./touch-size";

const ROWS = 6;
const LINE = 26;
const HEADING = 30;
/** The room of each text, in units of the page. */
const ROOM = { day: 230, when: 250, name: 300, state: 160, label: 220, value: 280, title: 504 };
const BANNER = { width: 186, height: 162 };
const FACT_ROOM = 272;
/** A list of days longer than this many letters takes several lines. */
const LINE_OF_DAYS = 18;

const STATE_LOOKS: Readonly<Record<string, string>> = { won: "good", open: "told" };
const STATE_TEXTS: Readonly<Record<string, string>> = {
  open: "calendar.open",
  won: "calendar.won",
};

interface TextProps {
  text: string;
  room: number;
  heading?: boolean;
  end?: boolean;
}

/** A line of the plate, narrower when it would leave its room. */
function PlateText({ text, room, heading = false, end = false }: TextProps) {
  const size = useTouch() ? SIDE_SIZE : 1;
  return (
    <FitText
      text={text}
      room={room * size}
      size={(heading ? HEADING : LINE) * size}
      bold={heading}
      held={end ? "right" : "left"}
    />
  );
}

interface CupRowProps {
  cup: Cup;
  name: string;
  slot: number;
  on: boolean;
  onPick: () => void;
}

function CupRow({ cup, name, slot, on, onPick }: CupRowProps) {
  const quiet = cup.known && !cup.shut ? "" : "quiet";
  return (
    <div className={`calendar-cup slot-${slot} ${on ? "on" : ""}`} onClick={onPick}>
      <CupMark cup={cup} />
      <div className={`calendar-line calendar-cup-name ${quiet}`}>
        <PlateText text={name} room={ROOM.name} />
      </div>
      <div className={`calendar-line calendar-cup-state ${STATE_LOOKS[cup.state] ?? "quiet"}`}>
        <PlateText
          text={useText(STATE_TEXTS[cup.state] ?? "calendar.closed")}
          room={ROOM.state}
          end
        />
      </div>
    </div>
  );
}

/** Days in a row are joined: "1–5," "7–11". */
function writtenDays(days: readonly number[]): string[] {
  const parts: string[] = [];
  let from = 0;
  days.forEach((day, at) => {
    if (days[at + 1] === day + 1) return;
    parts.push(from === at ? `${day}` : `${days[from]}–${day}`);
    from = at + 1;
  });
  return parts.map((part, at) => (at === parts.length - 1 ? part : `${part},`));
}

/** A pack's own picture, as large as the emblem's place lets it. */
function Banner({ of: banner }: { of: BannerPicture }) {
  const fit = Math.min(BANNER.width / banner.width, BANNER.height / banner.height);
  const width = `${((banner.width * fit) / BANNER.width) * 100}%`;
  const height = `${((banner.height * fit) / BANNER.height) * 100}%`;
  return (
    <div className="calendar-banner">
      <img style={{ width, height }} src={banner.src} />
    </div>
  );
}

function Picture({ cup }: { cup: Cup }) {
  const banner = usePicture(cup.banner);
  return (
    <>
      {banner ? (
        <Banner of={banner} />
      ) : (
        <Emblem of={cup.emblem} sheet={LARGE} look="calendar-large" />
      )}
      {cup.shut && <Emblem of={LOCK} sheet={LARGE} look="calendar-large lock" />}
    </>
  );
}

function FactRow({ fact, slot }: { fact: Fact; slot: number }) {
  return (
    <div className={`calendar-fact slot-${slot}`}>
      <div className="calendar-line quiet calendar-fact-label">
        <PlateText text={fact.label} room={ROOM.label} />
      </div>
      <div className={`calendar-line calendar-fact-value ${fact.look}`}>
        <PlateText text={fact.value} room={ROOM.value} end />
      </div>
    </div>
  );
}

function About({ year, day, cup, name }: { year: Year; day: number; cup: Cup; name: string }) {
  const days = daysOf(year, cup);
  const spans = writtenDays(days);
  const held = spans.join(" ");
  const many = held.length > LINE_OF_DAYS;
  const next = useWhen(Math.min(...days.map((one) => daysUntil(year, one))));
  return (
    <div className={`calendar-about ${many ? "many-days" : ""}`}>
      <div className="calendar-rule" />
      <div className="calendar-heading calendar-about-name">
        <PlateText text={name} room={ROOM.title} heading />
      </div>
      <Picture cup={cup} />
      <div className="calendar-line quiet calendar-held-label">{useText("calendar.held")}</div>
      <div className="calendar-line calendar-held">
        {many ? (
          spans.map((span) => <span key={span}>{span}</span>)
        ) : (
          <PlateText text={held} room={FACT_ROOM} />
        )}
      </div>
      <div className="calendar-line quiet calendar-next-label">{useText("calendar.next")}</div>
      <div className="calendar-line calendar-next">
        <PlateText text={next} room={FACT_ROOM} />
      </div>
      {useFacts(year, day, cup).map((fact, slot) => (
        <FactRow key={slot} fact={fact} slot={slot} />
      ))}
    </div>
  );
}

function NoCups({ arena }: { arena: boolean }) {
  return (
    <div className="calendar-about">
      <Emblem of={NO_CUPS} sheet={LARGE} look="calendar-none-picture" />
      <div className="calendar-heading calendar-none-title">{useText("calendar.none")}</div>
      <div className="calendar-none-note">
        {useText(arena ? "calendar.none_note" : "calendar.no_arena")}
      </div>
    </div>
  );
}

interface CupCardProps {
  year: Year;
  day: number;
  chosen: number;
  onPick: (at: number) => void;
}

/** The chosen day, its cups and what is known of the chosen one. */
export function CupCard({ year, day, chosen, onPick }: CupCardProps) {
  const held = cupsOn(year, day);
  const names = useCupNames(held);
  const when = useWhen(daysUntil(year, day));
  const first = Math.max(0, Math.min(chosen + 1 - ROWS, held.length - ROWS));
  const cup = held[chosen];
  return (
    <div className="calendar-plate calendar-card">
      <div className="calendar-heading calendar-card-day">
        <PlateText text={useText("calendar.day", { day })} room={ROOM.day} heading />
      </div>
      <div className="calendar-line calendar-card-when">
        <PlateText text={day < year.today ? "" : when} room={ROOM.when} end />
      </div>
      {cup ? (
        <About year={year} day={day} cup={cup} name={names[chosen] ?? ""} />
      ) : (
        <NoCups arena={year.arena} />
      )}
      {held.slice(first, first + ROWS).map((each, slot) => (
        <CupRow
          key={each.row}
          cup={each}
          name={names[first + slot] ?? ""}
          slot={slot}
          on={first + slot === chosen}
          onPick={() => onPick(first + slot)}
        />
      ))}
      {held.length > ROWS && (
        <div className="calendar-line quiet calendar-more">{`${chosen + 1} / ${held.length}`}</div>
      )}
    </div>
  );
}
