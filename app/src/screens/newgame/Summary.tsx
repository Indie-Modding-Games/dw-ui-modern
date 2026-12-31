import { FitText } from "../../parts/FitText";
import type { Choice } from "./choices";
import { useNewGameText } from "./texts";

const LABEL_ROOM = 206;
const VALUE_ROOM = 264;
const LETTERS = 23;

/** All that is chosen, what is not as the original lit. */
export function Summary({ choices }: { choices: readonly Choice[] }) {
  return (
    <div className="setup-choice">
      <span className="setup-choice-name">
        {useNewGameText({ own: "yours", game: "main_menu.new_game" })}
      </span>
      <div className="setup-summary">
        {choices.map((choice) => (
          <Line key={choice.id} choice={choice} />
        ))}
      </div>
      <span className="setup-choice-final">
        {useNewGameText({ own: "final", game: "new_game_randomizer.about_start" })}
      </span>
    </div>
  );
}

function Line({ choice: { label, sides, at } }: { choice: Choice }) {
  return (
    <div className="setup-summary-line">
      <div className="setup-summary-label">
        <FitText text={useNewGameText(label)} room={LABEL_ROOM} size={LETTERS} />
      </div>
      <div className={`setup-summary-value ${at > 0 ? "on" : ""}`}>
        <FitText
          text={useNewGameText(sides[at]!.name)}
          room={VALUE_ROOM}
          size={LETTERS}
          held="right"
        />
      </div>
    </div>
  );
}
