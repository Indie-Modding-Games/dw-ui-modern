import type { Answer } from "../../contract/names";
import { useQuery } from "../../contract/query";
import { useTexts } from "../../contract/text";
import { Cover } from "../../parts/Cover";
import { Mark } from "../../parts/Mark";
import { Cut, type Rect } from "../../parts/Sprite";
import type { StepProps } from "./Setup";

type Score = Answer<"versus.score">;

const SIDES = [0, 1];
const WINNERS = ["host", "guest"];
const NAMES = ["1P", "2P"];
const MOST_ROWS = 5;
const PIXEL = 3;
const ROW = { top: 183, height: 60, flash: 189 };
/** The pieces of the frame: where each one goes and where it is in the picture of its side. */
const EDGES: readonly (readonly [look: string, side: number, rect: Rect])[] = [
  ["top left", 0, [0, 15, 4, 4]],
  ["bottom left", 0, [0, 212, 4, 4]],
  ["whole left", 0, [0, 19, 4, 8]],
  ["over left", 0, [4, 15, 8, 3]],
  ["under left", 0, [4, 213, 8, 3]],
  ["over right", 1, [4, 15, 8, 3]],
  ["under right", 1, [4, 213, 8, 3]],
  ["top right", 1, [146, 15, 4, 4]],
  ["bottom right", 1, [146, 212, 4, 4]],
  ["whole right", 1, [0, 19, 4, 8]],
];
const DONE: Rect = [0, 236, 134, 19];
const OPEN: Rect = [0, 216, 134, 20];
const BOX: Rect = [168, 200, 14, 14];
const WON: Rect = [600, 0, 48, 48];
const LOST: Rect = [648, 0, 48, 48];

const FLASH_SHEET = { src: "/texture/stddat/taisen2?palette=1", width: 128, height: 144 };
const FLASH: Rect = [48, 16, 78, 24];

/** The pictures of a side, in its own colours. */
const sheetOf = (side: number) => ({
  src: `/texture/stddat/taisen1?palette=${side}`,
  width: 256,
  height: 256,
});

const FIRST_FACE = 3;
const LAST_FACE = 66;
const FACE = { columns: 8, pitch: 32, side: 16 };
/** The species whose small picture does not take the first palette. */
const PALETTES: readonly (readonly number[])[] = [
  [],
  [4, 5, 7, 10, 11, 25, 34, 44, 56],
  [17, 22, 29, 35, 45, 46, 62],
  [6, 40, 47, 48, 49, 63, 65],
  [60, 64],
];

/** The small picture of a species. */
function Face({ species }: { species: number }) {
  if (species < FIRST_FACE || species > LAST_FACE) return null;
  const at = species - FIRST_FACE;
  const palette = Math.max(
    0,
    PALETTES.findIndex((of) => of.includes(species)),
  );
  const src = `/texture/stddat/16taisen?palette=${palette}`;
  const { columns, pitch, side } = FACE;
  const rect: Rect = [(at % columns) * pitch, Math.floor(at / columns) * pitch, side, side];
  return <Cut of={{ src, width: 256, height: 256 }} rect={rect} look="score-face" />;
}

function Row({ score, side, row }: { score: Score; side: number; row: number }) {
  const result = score.results[row];
  const won = result === WINNERS[side];
  const shift = row === score.round ? score.offset * PIXEL * (side === 0 ? -1 : 1) : 0;
  return (
    <div
      className={`score-row side-${side}`}
      style={{ top: ROW.top + ROW.height * row, transform: `translateX(${shift}px)` }}
    >
      <Cut
        of={sheetOf(side)}
        rect={result === undefined ? OPEN : DONE}
        look={`score-bar ${result === undefined ? "" : "done"}`}
      />
      <Face species={score.sides[side]?.faces[row] ?? 0} />
      {result !== undefined && <Mark rect={won ? WON : LOST} look="score-mark" />}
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
        {EDGES.map(([look, side, rect]) => (
          <Cut key={look} of={sheetOf(side)} rect={rect} look={`score-edge ${look}`} />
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
          <div className="score-flash" style={{ top: ROW.flash + ROW.height * score.round }}>
            <Cut of={FLASH_SHEET} rect={FLASH} look="score-light" />
          </div>
        )}
        {SIDES.map((side) => (
          <div key={side} className={`score-totals side-${side}`}>
            <span className="score-word">{win}</span>
            <Cut of={sheetOf(side)} rect={BOX} look="score-box" />
            <span className="score-total">{score.sides[side]?.wins}</span>
            <span className="score-word lose">{lose}</span>
            <Cut of={sheetOf(side)} rect={BOX} look="score-box lose" />
            <span className="score-total lose">{score.sides[side]?.losses}</span>
          </div>
        ))}
      </div>
    </>
  );
}
