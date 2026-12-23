import { memo } from "react";
import { BOLD_WIDTHS, PLAIN_WIDTHS } from "./letter-widths";
import { textWidth } from "./text-width";

/** Where a squeezed text stays. */
type Held = "left" | "center" | "right";

interface FitTextProps {
  text: string;
  /** The width it may take, and the size of its letters, in dp. */
  room: number;
  size: number;
  bold?: boolean;
  held?: Held;
}

/** A text of one line, drawn narrower when it would not fit its room. */
export const FitText = memo(function FitText({
  text,
  room,
  size,
  bold = false,
  held = "left",
}: FitTextProps) {
  const width = textWidth(text, bold ? BOLD_WIDTHS : PLAIN_WIDTHS) * size;
  const squeeze = Math.min(1, room / Math.max(1, width));
  return (
    <div
      className="fit-text"
      style={{ transform: `scale(${squeeze}, 1)`, transformOrigin: `${held} center` }}
    >
      {text}
    </div>
  );
});
