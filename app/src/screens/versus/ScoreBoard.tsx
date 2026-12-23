import type { Answer } from "../../contract/names";
import { useQuery } from "../../contract/query";
import { useTexts } from "../../contract/text";
import { Cover } from "../../parts/Cover";
import type { StepProps } from "./Setup";

type Score = Answer<"versus.score">;

const SIDES = [0, 1];
const WINNERS = ["host", "guest"];
const NAMES = ["1P", "2P"];
const MOST_ROWS = 5;
const PIXEL = 3;
const ROW = { top: 183, height: 60, flash: 189 };
const EDGES = [
  "top left",
  "bottom left",
  "whole left",
  "over left",
  "under left",
  "over right",
  "under right",
  "top right",
  "bottom right",
  "whole right",
];

function Row({ score, side, row }: { score: Score; side: number; row: number }) {
  const result = score.results[row];
  const won = result === WINNERS[side];
  const shift = row === score.round ? score.offset * PIXEL * (side === 0 ? -1 : 1) : 0;
  return (
    <div
      className={`score-row side-${side}`}
      style={{ top: ROW.top + ROW.height * row, transform: `translateX(${shift}px)` }}
    >
      {result !== undefined && (
        <span className={`score-mark ${won ? "won" : "lost"}`}>{won ? "O" : "X"}</span>
      )}
    </div>
  );
}

/** What each side has won, between battles. */
export function ScoreBoard({ state }: StepProps) {
  const score = useQuery("versus.score");
  const [title, win, lose] = useTexts([
    "versus.score_title",
    "versus.score_win",
    "versus.score_lose",
  ]);
  if (!score) return null;
  const rows = Array.from({ length: Math.min(state.battles, MOST_ROWS) }, (_, row) => row);
  return (
    <>
      <Cover look="score-black" opacity={score.black} />
      <div className="score-board">
        {SIDES.map((side) => (
          <div key={side} className={`score-panel side-${side}`} />
        ))}
        {EDGES.map((edge) => (
          <div key={edge} className={`score-edge ${edge}`} />
        ))}
        <span className="score-title">{title}</span>
        {SIDES.map((side) => (
          <span key={side} className={`score-player side-${side}`}>
            {NAMES[side]}
          </span>
        ))}
        {SIDES.map((side) =>
          rows.map((row) => <Row key={`${side}.${row}`} score={score} side={side} row={row} />),
        )}
        {score.flash && (
          <div className="score-flash" style={{ top: ROW.flash + ROW.height * score.round }} />
        )}
        {SIDES.map((side) => (
          <div key={side} className={`score-totals side-${side}`}>
            <span className="score-word">{win}</span>
            <span className="score-total">{score.sides[side]?.wins}</span>
            <span className="score-word lose">{lose}</span>
            <span className="score-total lose">{score.sides[side]?.losses}</span>
          </div>
        ))}
      </div>
    </>
  );
}
