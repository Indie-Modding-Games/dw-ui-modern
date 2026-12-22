import type { ReactNode } from "react";
import { useText } from "../contract/text";
import type { RowFocus } from "./use-rows";

interface EntryProps {
  id: string;
  text: string;
  focus: RowFocus;
  onChoose: () => void;
  disabled?: boolean;
  look?: string;
  children?: ReactNode;
}

/** An entry of a menu: the bar at its left edge shows while it has the focus. */
export function Entry({ id, text, focus, onChoose, disabled, look = "", children }: EntryProps) {
  return (
    <button
      className={`entry ${id} ${look}`}
      disabled={disabled}
      ref={focus.ref}
      onFocus={focus.onFocus}
      onClick={onChoose}
    >
      <div className="entry-mark" />
      <span className="entry-text">{useText(text)}</span>
      {children}
    </button>
  );
}
