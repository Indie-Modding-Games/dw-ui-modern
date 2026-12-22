import type { ReactNode } from "react";
import { usePrompt } from "../contract/game";
import { useText } from "../contract/text";

export function Key({ action }: { action: string }) {
  return <span className="key">{usePrompt(action)}</span>;
}

interface PromptProps {
  action: string;
  text: string;
  /** The key of the other way, before it. */
  back?: string;
}

export function Prompt({ action, text, back }: PromptProps) {
  return (
    <div className="prompt">
      {back && <Key action={back} />}
      <Key action={action} />
      <span>{useText(text)}</span>
    </div>
  );
}

/** The foot of a panel: a line over the keys. */
export function Prompts({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="prompts-rule" />
      <div className="prompts">{children}</div>
    </>
  );
}
