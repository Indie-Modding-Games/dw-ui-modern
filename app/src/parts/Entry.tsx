import type { ReactNode } from "react";
import { useText } from "../contract/text";
import type { RowFocus } from "./use-rows";

interface EntryProps {
  id: string;
  /** The key of its text; without one the entry shows its children. */
  text?: string;
  focus: RowFocus;
  onChoose: () => void;
  disabled?: boolean;
  look?: string;
  children?: ReactNode;
}

/** An entry of a menu. */
export function Entry({ id, text, focus, onChoose, disabled, look = "", children }: EntryProps) {
  const label = useText(text ?? "");
  return (
    <button
      className={`entry ${id} ${look}`}
      disabled={disabled}
      ref={focus.ref}
      onFocus={focus.onFocus}
      tabIndex={focus.tabIndex}
      onClick={onChoose}
    >
      {text !== undefined && <span className="entry-text">{label}</span>}
      {children}
    </button>
  );
}
