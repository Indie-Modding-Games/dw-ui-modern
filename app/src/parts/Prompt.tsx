import { memo, type ReactNode } from "react";
import { usePrompt } from "../contract/game";
import { useText } from "../contract/text";

export const Key = memo(function Key({ action }: { action: string }) {
  return <span className="key">{usePrompt(action)}</span>;
});

interface PromptProps {
  action: string;
  text: string;
  /** The key of the other way, before it. */
  back?: string;
}

export const Prompt = memo(function Prompt({ action, text, back }: PromptProps) {
  return (
    <div className="prompt">
      {back && <Key action={back} />}
      <Key action={action} />
      <span>{useText(text)}</span>
    </div>
  );
});

/** The foot of a panel: a line over the keys. */
export function Prompts({ children }: { children: ReactNode }) {
  return <div className="prompts">{children}</div>;
}

/** The foot of a panel where confirm chooses and cancel goes back. */
export function AcceptPrompts() {
  return (
    <Prompts>
      <Prompt action="confirm" text="common.accept" />
      <Prompt action="cancel" text="common.back" />
    </Prompts>
  );
}
