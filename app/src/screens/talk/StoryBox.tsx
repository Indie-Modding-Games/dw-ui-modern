import type { Answer } from "../../contract/names";
import { useQuery } from "../../contract/query";
import { Key } from "../../parts/Prompt";
import { PromptedText } from "../../parts/PromptedText";
import "../../styles/talk.css";

type Textbox = Answer<"story.textbox">;

/** A letter's cell and the padding of a box the script sizes. */
const COLUMN = 36;
const ROW = 39;
const PADDING = 30;
const SMALLEST = 0.05;

function sizeOf({ kind, size }: Textbox) {
  if (kind !== "sized") return {};
  const width = size.columns * COLUMN + PADDING;
  const height = size.rows * ROW + PADDING;
  return { width, height, left: -width / 2, top: -height / 2 };
}

interface RowProps {
  at: number;
  row: Textbox["rows"][number];
  chosen: boolean;
}

function Row({ at, row, chosen }: RowProps) {
  return (
    <div className={`story-row row-${at}`}>
      {chosen && <div className="choice-mark" />}
      {row.runs.map(({ text, color }, run) => (
        <PromptedText key={run} text={text} color={color} originalButtons />
      ))}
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
  const shown = (
    <div
      className={`story-box ${place}`}
      style={{ ...sizeOf(box), transform: `scale(${Math.max(box.opening, SMALLEST)})` }}
    >
      {opened &&
        box.rows.map((row, at) => (
          <Row key={at} at={at} row={row} chosen={at === box.cursor_row} />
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
