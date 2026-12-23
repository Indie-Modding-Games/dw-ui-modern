import type { ReactNode } from "react";
import "../styles/speaker-box.css";
import { Key } from "./Prompt";

/** The original's bar is as wide as the letters of the longest answer. */
const LETTER = 36;
const BAR_ENDS = 6;

const linesOf = (text: string): string[] => text.split("\n").filter((line) => line !== "");

interface AnswersProps {
  answers: string[];
  chosen: number;
  hugs: boolean;
}

function Answers({ answers, chosen, hugs }: AnswersProps) {
  const longest = Math.max(...answers.map((answer) => [...answer].length));
  const look = hugs ? "hugs" : "";
  const width = hugs ? "auto" : longest * LETTER + BAR_ENDS;
  return answers.map((answer, at) => (
    <div key={at} className="spoken-line">
      <span className={`answer-bar ${look} ${at === chosen ? "selected" : ""}`} style={{ width }}>
        {answer}
      </span>
    </div>
  ));
}

interface SpeakerBoxProps {
  speaker: string;
  text: string;
  /** The answer the cursor is on, when `text` is the player's answers. */
  chosen?: number | undefined;
  /** The bar is only as wide as its answer. */
  hugs?: boolean;
  /** The player is who speaks. */
  player?: boolean;
  /** The talk goes on with the confirm key. */
  waits?: boolean;
  look?: string;
  children?: ReactNode;
}

/** What the people of a counter say; the game moves the answers. */
export function SpeakerBox(props: SpeakerBoxProps) {
  const { speaker, text, chosen, look = "", children } = props;
  const { hugs = false, player = false, waits = false } = props;
  const lines = linesOf(text);
  return (
    <div className={`speaker-box ${look}`}>
      {speaker !== "" && (
        <span className={`speaker-name ${player ? "player" : ""}`}>{speaker}</span>
      )}
      {chosen === undefined || lines.length === 0 ? (
        lines.map((line, at) => (
          <span key={at} className="spoken-line">
            {line}
          </span>
        ))
      ) : (
        <Answers answers={lines} chosen={chosen} hugs={hugs} />
      )}
      {children}
      {waits && (
        <div className="speaker-wait">
          <Key action="confirm" />
        </div>
      )}
    </div>
  );
}
