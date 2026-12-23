import { useText } from "../contract/text";
import "../styles/yes-no-box.css";

/** A question of the game with its two answers in the second line; the game moves the choice. */
export function YesNoBox({ text, choice }: { text: string; choice: number }) {
  const [question = "", said = ""] = useText(text).split("\n");
  const [yes, no] = said.split(/\s+/).filter((word) => word !== "");
  const own = [useText("common.yes"), useText("common.no")];
  const answers = [yes ?? own[0], no ?? own[1]];
  return (
    <div className="yes-no-box">
      <span className="yes-no-question">{question}</span>
      <div className="yes-no-answers">
        {answers.map((answer, at) => (
          <div key={at} className={`yes-no-answer ${at === choice ? "selected" : ""}`}>
            <span>{answer}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
