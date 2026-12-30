import { useText } from "../../contract/text";
import { textWidth } from "../../parts/text-width";

/** What the frame takes at the sides, in letters. */
const SIDES = 1.3;

interface StampProps {
  /** The key of its word. */
  text: string;
  size: number;
  room: number;
  /** Where it is stamped. */
  look: string;
  /** Comes down on the paper now. */
  hits: boolean;
}

export function Stamp({ text, size, room, look, hits }: StampProps) {
  const word = useText(text);
  if (word === "") return null;
  const fontSize = Math.min(size, room / (textWidth(word) + SIDES));
  return (
    <div className={`notebook-stamp ${look}`} style={{ width: room }}>
      <div className={`notebook-stamped ${hits ? "hits" : ""}`} style={{ fontSize }}>
        {word}
      </div>
    </div>
  );
}
