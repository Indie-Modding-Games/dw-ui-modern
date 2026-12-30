import { useEffect, useState } from "react";
import { useSetting } from "../../contract/game";
import { useTexts } from "../../contract/text";
import { useSourceOr } from "../../parts/Sprite";
import { endOf, linesOf } from "../../parts/text-lines";
import type { Size } from "./Drawing";
import type { Entry } from "./notebook";
import { art } from "./notebook-art";

/** Of the numbers' column, of a line and of the room after a note, in letters. */
const NUMBER = 1.35;
const LINE = 1.2;
const AFTER = 0.35;
const LEAST = 0.6;
const STEP = 0.05;
/** How often the pencil moves, and how many words it writes, a second. */
const SECOND = 1000;
const BEATS = 20;
const WORDS = 8;
/** The letters of the scripts without spaces go one by one, faster. */
const LETTERS = 24;

interface NotesProps {
  of: Entry;
  room: Size;
  /** The largest its letters may be. */
  size: number;
  /** In how many seconds the last hint is written; undefined when the player has seen it. */
  writes?: number;
}

const heightOf = (texts: readonly string[], room: Size, letters: number): number =>
  texts.reduce(
    (sum, text) => sum + (linesOf(text, room.width / letters - NUMBER) * LINE + AFTER) * letters,
    0,
  );

function lettersFor(texts: readonly string[], room: Size, size: number): number {
  for (let share = 1; share > LEAST; share -= STEP) {
    if (heightOf(texts, room, size * share) <= room.height) return size * share;
  }
  return size * LEAST;
}

/** Counts the beats up to `last`, then rests. */
function useBeats(last: number): number {
  const [beat, setBeat] = useState(0);
  const on = beat < last;
  useEffect(() => {
    if (!on) return undefined;
    const timer = setInterval(() => setBeat((now) => now + 1), SECOND / BEATS);
    return () => clearInterval(timer);
  }, [on]);
  return beat;
}

/** As much of a text as the pencil has written, and whether it is writing. */
function useWritten(text: string, writes: number | undefined): { shown: string; busy: boolean } {
  const spaced = text.includes(" ");
  const parts = spaced ? text.split(" ") : [...text];
  const rate = spaced ? WORDS : LETTERS;
  const waits = writes ?? 0;
  const last = writes === undefined || text === "" ? 0 : (waits + parts.length / rate) * BEATS;
  const beat = useBeats(last);
  if (beat >= last) return { shown: text, busy: false };
  const written = Math.max(0, Math.floor((beat / BEATS - waits) * rate));
  return {
    shown: parts.slice(0, written).join(spaced ? " " : ""),
    busy: beat / BEATS >= waits,
  };
}

/** The hints written down of an entry, and the line that says there is another to ask for. */
export function Notes({ of: entry, room, size, writes }: NotesProps) {
  const ask = useSetting("notebook.ask") ?? "";
  const hints = useSetting("notebook_hints") !== false;
  const told = entry.notes.filter((note) => note !== "");
  const asks = hints && told.length < entry.notes.length && ask !== "";
  const texts = useTexts(asks ? [...told, ask] : told);
  const letters = lettersFor(texts, room, size);
  const across = room.width / letters - NUMBER;
  const last = told.length - 1;
  const { shown, busy } = useWritten(texts[last] ?? "", last < 0 ? undefined : writes);
  const pencil = useSourceOr(busy ? art("pencil") : "", "");
  if (told.length === 0 && !asks) return null;

  const end = endOf(shown, across);
  const above = heightOf(texts.slice(0, Math.max(0, last)), room, letters);
  return (
    <div className="notebook-notes" style={{ fontSize: letters, width: room.width }}>
      {texts.map((text, at) => (
        <div
          key={at}
          className={`notebook-note ${at > last ? "ask" : ""}`}
          style={{ height: (linesOf(text, across) * LINE + AFTER) * letters }}
        >
          <div className="notebook-number">{at + 1}</div>
          <div className="notebook-words">{at === last ? shown : text}</div>
        </div>
      ))}
      {pencil && (
        <img
          className={`notebook-pencil ${shown.length % 2 === 0 ? "leans" : ""}`}
          src={pencil}
          style={{
            left: (NUMBER + end.taken) * letters,
            top: above + (end.line - 0.3) * LINE * letters,
          }}
        />
      )}
    </div>
  );
}
