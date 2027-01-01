import type { Answer } from "../../contract/names";
import { useControl } from "../../contract/game";
import { useQuery } from "../../contract/query";
import { isFace } from "../../parts/key-art";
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
/** The original's box, which holds four rows, and its bar: in its own pixels, three dp each. */
const BOX_WIDTH = 786;
const BOX_HEIGHT = 177;
const PIXEL = 3;
const KEY_LETTER = 26;
const BUTTON_GAP = 6;
const BAR = { column: 12, ends: 2, longest: 240 };

/** The size of the letters, what a box keeps at its two sides, whether its bar is as wide as the answer or as the box, and how far it stands out, a row's height, the padding over and under the rows, and the waiting button: its place from the corner, its least width and its sides. */
const LOOKS: PerSkin<{
  letter: number;
  sides: number;
  hugs: boolean;
  spare: number;
  row: number;
  ends: number;
  button: { right: number; top: number; least: number; sides: number };
}> = {
  pixel: {
    letter: 30,
    sides: 60,
    hugs: false,
    spare: 12,
    row: 36,
    ends: 30,
    button: { right: 21, top: 51, least: 28, sides: 12 },
  },
  astra: {
    letter: 33,
    sides: 34,
    hugs: true,
    spare: 0,
    row: 39,
    ends: 16,
    button: { right: 20, top: 48, least: 26, sides: 20 },
  },
};

type Words = Textbox["rows"][number];

/** In letters. */
const widthOf = ({ runs }: Words): number =>
  runs.reduce((width, { text }) => width + textWidth(text), 0);

interface Place {
  width?: number;
  height?: number;
  left?: number;
  top?: number;
}

function sizeOf({ kind, size, rows }: Textbox, row: number, ends: number): Place {
  if (kind !== "sized") return { height: Math.max(BOX_HEIGHT, rows.length * row + ends) };
  const width = size.columns * COLUMN + PADDING;
  const height = size.rows * ROW + PADDING;
  return { width, height, left: -width / 2, top: -height / 2 };
}

/** The original's bar is as wide as the page's longest line, when it says how long that is. */
function barWidth(columns: number, words: number, hugs: boolean, spare: number) {
  if (columns >= 0) {
    return Math.min(columns * BAR.column + BAR.ends, BAR.longest) * PIXEL + spare;
  }
  return hugs ? words : "100%";
}

/** How far from the right side of the box the waiting button begins, with its gap. */
function useButtonRoom(): number {
  const { button } = useSkin(LOOKS);
  const control = useControl("confirm");
  const letters = isFace(control) ? 0 : KEY_LETTER * textWidth(control.label, "small");
  return button.right + Math.max(button.least, letters + button.sides) + BUTTON_GAP;
}

interface RowProps {
  at: number;
  row: Words;
  chosen: boolean;
  columns: number;
  /** The width of the box, and what its right side keeps when that is more than usual. */
  width: number;
  right: number;
}

function Row({ at, row, chosen, columns, width, right }: RowProps) {
  const { letter, sides, hugs, spare } = useSkin(LOOKS);
  const words = letter * widthOf(row);
  const squeeze = Math.min(1, (width - sides / 2 - Math.max(sides / 2, right)) / Math.max(1, words));
  return (
    <div className={`story-row row-${at} ${chosen ? "chosen" : ""}`}>
      {chosen && (
        <div className="choice-bar" style={{ width: barWidth(columns, words, hugs, spare) }} />
      )}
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
  const { row, ends, button } = useSkin(LOOKS);
  const buttonRoom = useButtonRoom();
  const naming = useQuery("naming.is_open") === true;
  if (!box || naming) return null;
  const place = box.kind === "sized" ? "sized" : box.top ? "top" : "";
  const opened = box.opening >= 1;
  const size = sizeOf(box, row, ends);
  // A row next to the button ends before it, also while the button is not there.
  const besideButton = (at: number) =>
    (size.height ?? BOX_HEIGHT) - button.top < ends / 2 + (at + 1) * row;
  const shown = (
    <div
      className={`story-box ${place}`}
      style={{ ...size, transform: `scale(${Math.max(box.opening, SMALLEST)})` }}
    >
      {opened &&
        box.rows.map((words, at) => (
          <Row
            key={at}
            at={at}
            row={words}
            chosen={at === box.cursor_row}
            columns={box.cursor_columns}
            width={size.width ?? BOX_WIDTH}
            right={box.kind !== "sized" && besideButton(at) ? buttonRoom : 0}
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
