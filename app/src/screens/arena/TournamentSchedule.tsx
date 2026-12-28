import { send, useSetting, useStep } from "../../contract/game";
import { type Places, usePlaces } from "../../contract/places";
import { useText } from "../../contract/text";
import { rowsOf } from "../../parts/ListWindow";
import { Key } from "../../parts/Prompt";
import "../../styles/text-colors.css";
import "../../styles/tournament-schedule.css";

const DAYS = 5;
const ROWS = 6;
const COLUMN_WIDTH = 153;
const ROW_HEIGHT = 48;
const CURSOR = { left: 21, top: 75 } as const;
const WITH_GRID: readonly string[] = ["schedule", "peek"];
const WITH_TALK: readonly string[] = ["question", "choice"];

interface Lines {
  rows: number;
  runs: Places;
  text: Places;
  color: Places;
}

/** Lines the game already has as words, each run with its colour. */
function TextLines({ rows, runs, text, color, chosen = -1 }: Lines & { chosen?: number }) {
  return rowsOf(rows).map((row, at) => (
    <div key={row} className={`cup-line ${at === chosen ? "at" : ""}`}>
      <div className="entry-cursor" />
      {rowsOf(runs.number(row)).map((run) => (
        <span key={run} className={`text-color-${color.text(`${row}.${run}`)}`}>
          {text.text(`${row}.${run}`)}
        </span>
      ))}
    </div>
  ));
}

function Day({ day, name }: { day: number; name: string }) {
  const grades = usePlaces("tournament_schedule.cell.<n>.<n>.grade");
  const states = usePlaces("tournament_schedule.cell.<n>.<n>.state");
  return (
    <div className="cup-day">
      <span className="cup-day-name">{name}</span>
      {rowsOf(ROWS).map((row) => (
        <span key={row} className={`cup-grade ${states.text(`${day}.${row}`)}`}>
          {grades.text(`${day}.${row}`)}
        </span>
      ))}
      <div className="cup-day-line" />
    </div>
  );
}

function Grid() {
  const days = usePlaces("tournament_schedule.day.<n>");
  const column = useSetting("tournament_schedule.column") ?? 0;
  const row = useSetting("tournament_schedule.row") ?? 0;
  const left = CURSOR.left + COLUMN_WIDTH * column;
  const top = CURSOR.top + ROW_HEIGHT * row;
  return (
    <>
      <div className="cup-title">{useSetting("tournament_schedule.title") ?? ""}</div>
      <div className="cup-grid">
        <div className="cup-cursor" style={{ left, top }} />
        {rowsOf(DAYS).map((day, at) => (
          <Day key={day} day={at} name={days.text(day)} />
        ))}
        <div className="cup-head-line" />
      </div>
    </>
  );
}

function Info({ look }: { look: string }) {
  const lines = {
    rows: useSetting("tournament_schedule.info.rows") ?? 0,
    runs: usePlaces("tournament_schedule.info.<n>.runs"),
    text: usePlaces("tournament_schedule.info.<n>.run.<n>.text"),
    color: usePlaces("tournament_schedule.info.<n>.run.<n>.color"),
  };
  return (
    <div className={`cup-info ${look}`}>
      <TextLines {...lines} />
    </div>
  );
}

function Talk() {
  const lines = {
    rows: useSetting("tournament_schedule.talk.rows") ?? 0,
    runs: usePlaces("tournament_schedule.talk.<n>.runs"),
    text: usePlaces("tournament_schedule.talk.<n>.run.<n>.text"),
    color: usePlaces("tournament_schedule.talk.<n>.run.<n>.color"),
  };
  return (
    <div className="cup-talk">
      <TextLines {...lines} chosen={useSetting("tournament_schedule.talk_cursor") ?? -1} />
    </div>
  );
}

function PackCups() {
  return (
    <div className="cup-packs">
      <Key action="tab_next" />
      <span>{useText("collections.counter_cups")}</span>
    </div>
  );
}

/** The cups of the next days, what each one is, and whether to enter. */
export function TournamentSchedule() {
  const phase = useSetting("tournament_schedule.phase") ?? "";
  const packs = useSetting("tournament_schedule.pack_cups") === true;
  const talks = WITH_TALK.includes(phase);
  useStep((step) => send("tournament_schedule_action", step));
  return (
    <>
      {WITH_GRID.includes(phase) && <Grid />}
      {phase === "schedule" && packs && <PackCups />}
      {phase === "peek" && <Info look="" />}
      {talks && <Info look="over-talk" />}
      {talks && <Talk />}
    </>
  );
}
