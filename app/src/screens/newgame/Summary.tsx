import { useText } from "../../contract/text";
import { FitText } from "../../parts/FitText";
import type { Choice } from "./choices";

const LABEL_ROOM = 206;
const VALUE_ROOM = 264;
const LETTERS = 23;

/** All that is chosen, what is not as the original lit. */
export function Summary({ choices }: { choices: readonly Choice[] }) {
  return (
    <div className="setup-choice">
      <span className="setup-choice-name">{useText("orion.new_game.yours")}</span>
      <div className="setup-summary">
        {choices.map((choice) => (
          <Line key={choice.id} choice={choice} />
        ))}
      </div>
      <span className="setup-choice-final">{useText("orion.new_game.final")}</span>
    </div>
  );
}

function Line({ choice: { label, sides, at } }: { choice: Choice }) {
  return (
    <div className="setup-summary-line">
      <div className="setup-summary-label">
        <FitText text={useText(label)} room={LABEL_ROOM} size={LETTERS} />
      </div>
      <div className={`setup-summary-value ${at > 0 ? "on" : ""}`}>
        <FitText text={useText(sides[at]!.name)} room={VALUE_ROOM} size={LETTERS} held="right" />
      </div>
    </div>
  );
}
