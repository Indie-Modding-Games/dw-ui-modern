import { useText } from "../contract/text";
import "../styles/yes-no-box.css";

interface YesNoBoxProps {
  text: string;
  choice: number;
  onSide?: (side: "left" | "right") => void;
}

/** A question of the game with its two answers in the second line; the game moves the choice. */
export function YesNoBox({ text, choice, onSide }: YesNoBoxProps) {
  const [question = "", said = ""] = useText(text).split("\n");
  const [yes, no] = said.split(/\s+/).filter((word) => word !== "");
  const own = [useText("common.yes"), useText("common.no")];
  const answers = [yes ?? own[0], no ?? own[1]];
  return (
    <div className="yes-no-box">
      <span className="yes-no-question">{question}</span>
      <div className="yes-no-answers">
        {answers.map((answer, at) => (
          <div
            key={at}
            className={`yes-no-answer ${at === choice ? "selected" : ""}`}
            onClick={() => onSide?.(at === 0 ? "left" : "right")}
          >
            <span>{answer}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
