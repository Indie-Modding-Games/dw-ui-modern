import type { ReactNode } from "react";
import { useStep } from "../../contract/game";
import { Key } from "../../parts/Prompt";
import "../../styles/talk.css";

interface TalkBoxProps {
  look?: string;
  onAccept: () => void;
  children: ReactNode;
}

/** A notice of the game in the box people talk in. */
export function TalkBox({ look = "", onAccept, children }: TalkBoxProps) {
  useStep((step) => {
    if (step === "confirm") onAccept();
  });
  return (
    <div className={`story-box of-notice ${look}`} onClick={onAccept}>
      {children}
      <div className="story-prompt">
        <Key action="confirm" />
      </div>
    </div>
  );
}
