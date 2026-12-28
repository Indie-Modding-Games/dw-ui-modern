import { memo } from "react";
import { FitText } from "./FitText";
import type { Letters } from "./FitLabel";
import { textWidth } from "./text-width";

/** How much of its width each text of a row keeps, all alike, for the row to fit `room`. */
export function rowShare(texts: readonly string[], { size, face }: Letters, room: number): number {
  const width = texts.reduce((sum, text) => sum + textWidth(text, face) * size, 0);
  return width > room ? room / width : 1;
}

interface RowTextProps extends Letters {
  text: string;
  share: number;
}

/** A text of a row that gives back the width it is squeezed by. */
export const RowText = memo(function RowText({ text, size, face, share }: RowTextProps) {
  if (share >= 1) return <span>{text}</span>;
  const room = textWidth(text, face) * size * share;
  return (
    <div style={{ width: room }}>
      <FitText text={text} room={room} size={size} face={face} />
    </div>
  );
});
