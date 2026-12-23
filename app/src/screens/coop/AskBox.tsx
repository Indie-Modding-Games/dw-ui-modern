import { type ReactNode, useState } from "react";
import { cue, useStep } from "../../contract/game";
import { CoopButton } from "./CoopButton";

export interface AskAnswer {
  text: string;
  choose: () => void;
}

const STEPS: Readonly<Record<string, number>> = { left: -1, up: -1, right: 1, down: 1 };

interface AskBoxProps {
  look: string;
  answers: readonly AskAnswer[];
  onCancel: () => void;
  children: ReactNode;
  help?: ReactNode;
}

/** A question about another player, with its answers in a row. */
export function AskBox({ look, answers, onCancel, children, help }: AskBoxProps) {
  const [picked, setPicked] = useState(0);
  const at = Math.min(picked, answers.length - 1);
  useStep((step) => {
    if (step === "cancel") return onCancel();
    if (step === "confirm") return answers[at]?.choose();
    const to = at + (STEPS[step] ?? 0);
    if (to === at || !answers[to]) return;
    setPicked(to);
    cue("move");
  });
  return (
    <div className={`coop-box ${look}`}>
      {children}
      <div className="coop-buttons">
        {answers.map(({ text, choose }, index) => (
          <CoopButton key={text} text={text} at={index === at} onPress={choose} />
        ))}
      </div>
      {help}
    </div>
  );
}
