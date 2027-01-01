import type { ReactNode } from "react";
import { type PerSkin, useSkin } from "../skins/use-skin";
import { Key } from "./Prompt";
import "../styles/speaker-box.css";

/** A bar as wide as the letters of the longest answer; 0 when each is as wide as the box or its own. */
const LETTER: PerSkin<number> = { pixel: 0, astra: 36 };
const BAR_ENDS = 6;

const linesOf = (text: string): string[] => text.split("\n").filter((line) => line !== "");

interface AnswersProps {
  answers: string[];
  chosen: number;
  hugs: boolean;
  onAnswer: ((answer: number) => void) | undefined;
}

function Answers({ answers, chosen, hugs, onAnswer }: AnswersProps) {
  const letter = useSkin(LETTER);
  const longest = Math.max(...answers.map((answer) => [...answer].length));
  const wide = letter > 0 && !hugs && { style: { width: longest * letter + BAR_ENDS } };
  return answers.map((answer, at) => (
    <div
      key={at}
      className={`spoken-line answer ${at === chosen ? "selected" : ""}`}
      onClick={() => onAnswer?.(at)}
    >
      <span className="answer-cursor" />
      <span className="answer-bar" {...wide}>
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
  onAnswer?: (answer: number) => void;
  /** The bar is only as wide as its answer. */
  hugs?: boolean;
  /** It only waits for the player to go on. */
  waits?: boolean;
  /** The player is who speaks. */
  player?: boolean;
  look?: string;
  children?: ReactNode;
}

/** What the people of a counter say; the game moves the answers. */
export function SpeakerBox(props: SpeakerBoxProps) {
  const { speaker, text, chosen, onAnswer, look = "", children } = props;
  const { hugs = false, waits = false, player = false } = props;
  const lines = linesOf(text);
  return (
    <div className={`speaker-box ${look}`}>
      {speaker !== "" && (
        <span className={`speaker-name ${player ? "player" : ""}`}>{speaker}</span>
      )}
      {chosen === undefined || lines.length === 0 ? (
        lines.map((line, at) => (
          <span key={at} className="spoken-line plain">
            {line}
          </span>
        ))
      ) : (
        <Answers answers={lines} chosen={chosen} hugs={hugs} onAnswer={onAnswer} />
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
