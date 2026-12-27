import type { MouseEvent } from "react";
import { FitText } from "../../parts/FitText";
import type { Rows } from "../../parts/use-rows";
import { MapIcon } from "../map/MapIcon";
import { useWords, type Words } from "./words";

const LETTERS = 18;
const GAP = 8;
/** What the border and the padding of a button take from its text. */
const SIDES = 24;

export interface ChoiceOf {
  id: string;
  words: Words;
  onPress: () => void;
  on?: boolean;
  /** Whether pressing it only says why it cannot be. */
  off?: boolean;
}

interface ChoiceProps {
  of: ChoiceOf;
  width: number;
  rows: Rows;
}

export function Choice({ of: { id, words, onPress, on, off }, width, rows }: ChoiceProps) {
  const text = useWords(words);
  const look = [on && "on", off && "off"].filter(Boolean).join(" ");
  return (
    <button className={`dev-choice ${look}`} style={{ width }} {...rows.row(id)} onClick={onPress}>
      <FitText text={text} room={width - SIDES} size={LETTERS} held="center" />
    </button>
  );
}

interface ChoicesProps {
  of: readonly ChoiceOf[];
  width: number;
  rows: Rows;
}

/** Buttons that share a line in equal parts. */
export function Choices({ of, width, rows }: ChoicesProps) {
  const each = (width - GAP * (of.length - 1)) / of.length;
  return (
    <div className="dev-choices">
      {of.map((choice) => (
        <Choice key={choice.id} of={choice} width={each} rows={rows} />
      ))}
    </div>
  );
}

/** What a press on a piece of a row does, without choosing the row. */
export const pressed = (then: () => void) => (event: MouseEvent) => {
  event.stopPropagation();
  then();
};

export function Step({ by, onStep }: { by: -1 | 1; onStep: (by: number) => void }) {
  return (
    <div className="dev-step" onClick={pressed(() => onStep(by))}>
      <MapIcon name={by < 0 ? "minus" : "plus"} />
    </div>
  );
}

interface StepperProps {
  id: string;
  value: string;
  width: number;
  rows: Rows;
  onStep: (by: number) => void;
}

/** A value with a step at each side; the page takes left and right. */
export function Stepper({ id, value, width, rows, onStep }: StepperProps) {
  return (
    <button className="dev-row" style={{ width }} {...rows.row(id)}>
      <Step by={-1} onStep={onStep} />
      <div className="dev-stepped">{value}</div>
      <Step by={1} onStep={onStep} />
    </button>
  );
}

interface CaptionProps {
  words: Words;
  width: number;
  big?: boolean;
  held?: "left" | "center" | "right";
}

export function Caption({ words, width, big = false, held = "left" }: CaptionProps) {
  return (
    <div className={`dev-caption ${big ? "big" : ""} ${held}`} style={{ width }}>
      <FitText text={useWords(words)} room={width} size={big ? 24 : LETTERS} held={held} />
    </div>
  );
}
