import { memo, type ReactNode } from "react";
import { useControl, usePrompt } from "../contract/game";
import { useText } from "../contract/text";
import { KeyFace } from "./KeyFace";
import { isFace } from "./key-art";

export const Key = memo(function Key({ action }: { action: string }) {
  const control = useControl(action);
  return (
    <span className={isFace(control) ? "key face" : "key"}>
      <KeyFace of={control} />
    </span>
  );
});

interface PromptProps {
  action: string;
  text: string;
  /** The key of the other way, before it. */
  back?: string;
}

/** Whether two actions are on the same control, as the two ways of a stick, whose hint shows it once. */
export const useSameControl = (one: string, other: string): boolean =>
  usePrompt(one) === usePrompt(other);

function BothWays({ back, action }: { back: string; action: string }) {
  const once = useSameControl(back, action);
  return (
    <>
      <Key action={back} />
      {!once && <Key action={action} />}
    </>
  );
}

export const Prompt = memo(function Prompt({ action, text, back }: PromptProps) {
  return (
    <div className="prompt">
      {back ? <BothWays back={back} action={action} /> : <Key action={action} />}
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
