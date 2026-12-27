import { memo } from "react";
import { FitText } from "./FitText";
import { textWidth } from "./text-width";

/** How much of its width each text of a row keeps, all alike, for the row to fit `room`. */
export function rowShare(texts: readonly string[], size: number, room: number): number {
  const width = texts.reduce((sum, text) => sum + textWidth(text) * size, 0);
  return width > room ? room / width : 1;
}

interface RowTextProps {
  text: string;
  size: number;
  share: number;
}

/** A text of a row that gives back the width it is squeezed by. */
export const RowText = memo(function RowText({ text, size, share }: RowTextProps) {
  if (share >= 1) return <span>{text}</span>;
  const room = textWidth(text) * size * share;
  return (
    <div style={{ width: room }}>
      <FitText text={text} room={room} size={size} />
    </div>
  );
});
