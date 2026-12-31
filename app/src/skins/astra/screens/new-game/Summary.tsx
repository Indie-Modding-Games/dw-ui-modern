import type { Choice } from "./choices";
import { useNewGameText } from "./texts";

/** All that is chosen, what is not as the original lit. */
export function Summary({ choices }: { choices: readonly Choice[] }) {
  return (
    <div className="astra-choice">
      <span className="astra-choice-name">
        {useNewGameText({ own: "yours", game: "main_menu.new_game" })}
      </span>
      <div className="astra-summary">
        {choices.map((choice) => (
          <Line key={choice.id} choice={choice} />
        ))}
      </div>
      <span className="astra-choice-final">
        {useNewGameText({ own: "final", game: "new_game_randomizer.about_start" })}
      </span>
    </div>
  );
}

function Line({ choice: { label, sides, at } }: { choice: Choice }) {
  return (
    <div className="astra-summary-line">
      <span className="astra-summary-label">{useNewGameText(label)}</span>
      <span className={`astra-summary-value ${at > 0 ? "on" : ""}`}>
        {useNewGameText(sides[at]!.name)}
      </span>
    </div>
  );
}
