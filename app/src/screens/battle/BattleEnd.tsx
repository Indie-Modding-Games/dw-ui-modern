import { useEffect, useRef, useState } from "react";
import { act, useSetting, useStep } from "../../contract/game";
import type { Answer } from "../../contract/names";
import { useQuery } from "../../contract/query";
import { useMarkedTexts, useText, useTexts } from "../../contract/text";
import { Glyph } from "../../parts/Glyph";
import { Bar, percentOf } from "../../parts/Bar";
import { DropText } from "../../parts/DropText";
import { Key } from "../../parts/Prompt";
import { PromptedText } from "../../parts/PromptedText";
import { Scrim } from "../../parts/Scrim";
import { type EndRow, keysOf, rowsOf } from "./end-rows";
import {
  counting,
  finished,
  pressTally,
  startTally,
  stepTally,
  type Tally,
  type TallyCue,
  writtenOf,
} from "./tally";

type Result = Answer<"battle.result">;

const SECOND = 1000;
const DROP = 3;
const SLOTS = [0, 1];
const YELLOW = 7;
const GAIN = { top: 24, step: 39 };
const STAT_LABELS = Array.from(
  { length: 6 },
  (_, at) => `main.stat_labels.${`${at}`.padStart(4, "0")}`,
);

function useTally(result: Result, rows: readonly EndRow[], frame: number, fast: boolean) {
  const [tally, setTally] = useState(() => startTally(result, rows, fast));
  const now = useRef(tally);
  const change = ([next, cues]: [Tally, TallyCue[]]) => {
    now.current = next;
    setTally(next);
    cues.forEach((cue) => act(cue));
  };
  useEffect(() => {
    const timer = setInterval(() => {
      change(stepTally(now.current, rows));
      if (!finished(now.current, rows)) return;
      clearInterval(timer);
      act("battle.close");
    }, frame * SECOND);
    return () => clearInterval(timer);
  }, [rows, frame]);
  return { tally, press: () => change(pressTally(now.current)) };
}

function Gains({ tally, result }: { tally: Tally; result: Result }) {
  const labels = useTexts(STAT_LABELS);
  return (
    <div className="end-box end-gains">
      {tally.stats.map(({ value, gain, max }, at) => (
        <div key={at} className="end-gain" style={{ top: GAIN.top + GAIN.step * at }}>
          <span className="end-label">{labels[at]}</span>
          <span className="end-stat">{value}</span>
          <Bar
            fill={percentOf(value, 0, max)}
            look={`end-bar ${(result.stats[at]?.gain ?? 0) > 0 ? "raised" : ""}`}
          />
          {gain > 0 && (
            <>
              <div className="end-arrow">
                <Glyph name="gain" />
              </div>
              <span className="end-gained">{gain}</span>
            </>
          )}
        </div>
      ))}
      <div className="end-divider" />
    </div>
  );
}

interface MoneyProps {
  label: string;
  value: number;
  look: string;
  /** Whether what the battle says follows in the same box. */
  lined?: boolean;
}

function Money({ label, value, look, lined = false }: MoneyProps) {
  return (
    <div className={`end-box ${look}`}>
      {lined && <div className="end-line" />}
      <span className="end-label">{useText(label)}</span>
      <span className="end-amount">{value}</span>
    </div>
  );
}

function Said({ tally, rows }: { tally: Tally; rows: readonly EndRow[] }) {
  if (rows.length === 0) return null;
  const waiting = tally.row < rows.length && !tally.typing;
  return (
    <div className="end-text">
      {SLOTS.map((slot) => (
        <div key={slot} className="end-row">
          {writtenOf(tally, rows, slot).map(({ text, color }, at) => (
            <span key={at} className={color === YELLOW ? "end-name" : undefined}>
              {text}
            </span>
          ))}
        </div>
      ))}
      {waiting && (
        <div className="end-more">
          <Key action="confirm" />
        </div>
      )}
    </div>
  );
}

interface EndProps {
  result: Result;
  rows: readonly EndRow[];
  frame: number;
  fast: boolean;
}

function EndBox({ result, rows, frame, fast }: EndProps) {
  const { tally, press } = useTally(result, rows, frame, fast);
  const outcome = useText(result.outcome_key);
  const skip = useText("common.skip_count", { skip: "{prompt:confirm}" });
  const said = rows.length > 0;
  const balance = tally.balanceOpen;
  useStep((step) => {
    if (step === "confirm" || step === "cancel") press();
  });
  return (
    <Scrim look="fight-end" onClick={press}>
      <div className={`end-panel ${said ? "with-text" : ""} ${balance ? "with-balance" : ""}`}>
        <DropText text={outcome} drop={DROP} look="end-title" />
        {fast && (counting(tally) || tally.bits > 0) && (
          <div className="end-skip">
            <PromptedText text={skip} />
          </div>
        )}
        <Gains tally={tally} result={result} />
        {balance && <Money label="battle.outcome.total" value={tally.balance} look="end-balance" />}
        <Money label="common.bits" value={tally.bits} look="end-bits" lined={said} />
        <Said tally={tally} rows={rows} />
      </div>
    </Scrim>
  );
}

/** What the battle gave, counted as the original does. */
export function BattleEnd({ frame }: { frame: number }) {
  const result = useQuery("battle.result", ["battle.phase"]);
  const fast = useSetting("fast_tallies") === true;
  const keys = result ? keysOf(result.lines) : [];
  const texts = useMarkedTexts(keys);
  const [rows, setRows] = useState<EndRow[] | null>(null);
  const ready = result !== undefined && texts?.length === keys.length;
  useEffect(() => {
    if (ready && result && texts) setRows(rowsOf(result.lines, texts));
    // The rows stay as they were when the box opened.
  }, [ready]);
  if (!result || !rows) return null;
  return <EndBox result={result} rows={rows} frame={frame} fast={fast} />;
}
