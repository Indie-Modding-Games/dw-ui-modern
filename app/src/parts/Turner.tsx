import type { MouseEvent, ReactNode } from "react";
import "../styles/value-rows.css";

interface TurnerProps {
  onTurn: (by: number) => void;
  children: ReactNode;
}

/** A value between the two arrows that change it. */
export function Turner({ onTurn, children }: TurnerProps) {
  const press = (by: number) => (event: MouseEvent) => {
    event.stopPropagation();
    onTurn(by);
  };
  return (
    <div className="value-turner">
      <div className="value-turn" onClick={press(-1)}>
        <span>‹</span>
      </div>
      <div className="value-turner-value">{children}</div>
      <div className="value-turn" onClick={press(1)}>
        <span>›</span>
      </div>
    </div>
  );
}
