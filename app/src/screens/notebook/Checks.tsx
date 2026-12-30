import { useTexts } from "../../contract/text";
import { textWidth } from "../../parts/text-width";
import type { Condition } from "./notebook";

/** Of the box and the room after it, and between two conditions, in letters. */
const BOX = 1.25;
const APART = 0.9;

interface ChecksProps {
  of: readonly Condition[];
  room: number;
  size: number;
  look: string;
  /** Each on its own line. */
  stacked?: boolean;
}

/** The conditions of a goal, each with a box that is ticked once it holds. */
export function Checks({ of: conditions, room, size, look, stacked = false }: ChecksProps) {
  const texts = useTexts(conditions.map(({ label }) => label));
  if (conditions.length === 0) return null;
  const widths = texts.map((text) => textWidth(text) + BOX);
  const across = stacked
    ? Math.max(...widths)
    : widths.reduce((sum, width) => sum + width, APART * (widths.length - 1));
  const fontSize = Math.min(size, room / across);
  return (
    <div className={`notebook-line notebook-checks ${look}`} style={{ fontSize }}>
      {conditions.map(({ label, holds }, at) => (
        <div key={label} className={`notebook-check ${holds ? "holds" : ""}`}>
          <div className="notebook-box">
            {holds && (
              <>
                <div className="notebook-tick short" />
                <div className="notebook-tick" />
              </>
            )}
          </div>
          {texts[at]}
        </div>
      ))}
    </div>
  );
}
