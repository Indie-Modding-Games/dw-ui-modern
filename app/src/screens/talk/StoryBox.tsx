import type { Answer } from "../../contract/names";
import { useQuery } from "../../contract/query";
import { Key } from "../../parts/Prompt";
import { PromptedText } from "../../parts/PromptedText";
import { textWidth } from "../../parts/text-width";
import { type PerSkin, useSkin } from "../../skins/use-skin";
import "../../styles/talk.css";

type Textbox = Answer<"story.textbox">;

/** A letter's cell and the padding of a box the script sizes. */
const COLUMN = 36;
const ROW = 39;
const PADDING = 30;
const SMALLEST = 0.05;
/** The original's box, and its bar: in its own pixels, three dp each. */
const BOX_WIDTH = 786;
const PIXEL = 3;
const BAR = { column: 12, ends: 2, longest: 240 };

const LETTER = 30;
/** What a box keeps at its two sides, and whether its bar is as wide as the answer or as the box. */
const LOOKS: PerSkin<{ sides: number; hugs: boolean }> = {
  pixel: { sides: 60, hugs: false },
  astra: { sides: 34, hugs: true },
};

type Words = Textbox["rows"][number];

const widthOf = ({ runs }: Words): number =>
  LETTER * runs.reduce((width, { text }) => width + textWidth(text), 0);

interface Place {
  width?: number;
  height?: number;
  left?: number;
  top?: number;
}

function sizeOf({ kind, size }: Textbox): Place {
  if (kind !== "sized") return {};
  const width = size.columns * COLUMN + PADDING;
  const height = size.rows * ROW + PADDING;
  return { width, height, left: -width / 2, top: -height / 2 };
}

/** The original's bar is as wide as the page's longest line, when it says how long that is. */
function barWidth(columns: number, words: number, hugs: boolean): number | string {
  if (columns >= 0) return Math.min(columns * BAR.column + BAR.ends, BAR.longest) * PIXEL;
  return hugs ? words : "100%";
}

interface RowProps {
  at: number;
  row: Words;
  chosen: boolean;
  columns: number;
  /** The width of the box. */
  width: number;
}

function Row({ at, row, chosen, columns, width }: RowProps) {
  const { sides, hugs } = useSkin(LOOKS);
  const words = widthOf(row);
  const squeeze = Math.min(1, (width - sides) / Math.max(1, words));
  return (
    <div className={`story-row row-${at} ${chosen ? "chosen" : ""}`}>
      {chosen && <div className="choice-bar" style={{ width: barWidth(columns, words, hugs) }} />}
      {chosen && <div className="choice-mark" />}
      <div className="story-words" style={{ transform: `scale(${squeeze}, 1)` }}>
        {row.runs.map(({ text, color }, run) => (
          <PromptedText key={run} text={text} color={color} originalButtons />
        ))}
      </div>
    </div>
  );
}

/** What someone says, and the answers to choose from. The game looks for the mouse in the boxes of the `row-<n>`. */
export function StoryBox() {
  const box = useQuery("story.textbox");
  const naming = useQuery("naming.is_open") === true;
  if (!box || naming) return null;
  const place = box.kind === "sized" ? "sized" : box.top ? "top" : "";
  const opened = box.opening >= 1;
  const size = sizeOf(box);
  const shown = (
    <div
      className={`story-box ${place}`}
      style={{ ...size, transform: `scale(${Math.max(box.opening, SMALLEST)})` }}
    >
      {opened &&
        box.rows.map((row, at) => (
          <Row
            key={at}
            at={at}
            row={row}
            chosen={at === box.cursor_row}
            columns={box.cursor_columns}
            width={size.width ?? BOX_WIDTH}
          />
        ))}
      {box.prompt && (
        <div className="story-prompt">
          <Key action="confirm" />
        </div>
      )}
    </div>
  );
  return place === "sized" ? <div className="story-centre">{shown}</div> : shown;
}
