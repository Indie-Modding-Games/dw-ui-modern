import { memo } from "react";
import "../styles/fit-text.css";
import { LETTERS } from "../skins/letters";
import { useSkin } from "../skins/use-skin";
import { type Face, textWidth } from "./text-width";

/** Where a squeezed text stays. */
type Held = "left" | "center" | "right";

interface FitTextProps {
  text: string;
  /** The width it may take, and the size of its letters, in dp. */
  room: number;
  size: number;
  face?: Face;
  held?: Held;
}

/** A text of one line, drawn narrower when it would not fit its room. */
export const FitText = memo(function FitText({
  text,
  room,
  size,
  face = "body",
  held = "left",
}: FitTextProps) {
  // Another skin writes with other letters.
  useSkin(LETTERS);
  const width = textWidth(text, face) * size;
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
