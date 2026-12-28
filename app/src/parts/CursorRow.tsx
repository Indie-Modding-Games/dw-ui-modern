import type { ReactNode } from "react";

interface CursorRowProps {
  at: boolean;
  onChoose: () => void;
  onEnter?: () => void;
  dimmed?: boolean;
  look?: string;
  children: ReactNode;
}

/** A row of a list whose cursor the game moves. */
export function CursorRow({ at, onChoose, onEnter, dimmed, look = "", children }: CursorRowProps) {
  return (
    <div
      className={`entry ${look} ${at ? "at" : ""} ${dimmed ? "dimmed" : ""}`}
      onClick={onChoose}
      onPointerEnter={onEnter}
    >
      <span className="entry-cursor" />
      {children}
    </div>
  );
}
