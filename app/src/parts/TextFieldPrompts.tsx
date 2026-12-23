import { useHostState } from "@adoriona/orion-react";
import { Prompt } from "./Prompt";

interface TextFieldPromptsProps {
  editing: boolean;
  confirm: string;
  cancel: string;
  /** What confirm says while the field is open. */
  keep?: string;
}

/** Confirm and cancel of a page with a text field: while the letters type, Enter and Backspace. */
export function TextFieldPrompts({ editing, confirm, cancel, keep }: TextFieldPromptsProps) {
  const device = useHostState("host.device");
  const typing = editing && device !== "gamepad";
  return (
    <>
      <Prompt
        action={typing ? "key:enter" : "confirm"}
        text={editing ? (keep ?? confirm) : confirm}
      />
      <Prompt
        action={typing ? "key:backspace" : "cancel"}
        text={editing ? "common.erase" : cancel}
      />
    </>
  );
}
