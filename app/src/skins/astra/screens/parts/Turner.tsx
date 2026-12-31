import type { MouseEvent, ReactNode } from "react";
import "./setting-row.css";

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
    <div className="astra-turner">
      <div className="astra-turn" onClick={press(-1)}>
        <span>‹</span>
      </div>
      <div className="astra-turner-value">{children}</div>
      <div className="astra-turn" onClick={press(1)}>
        <span>›</span>
      </div>
    </div>
  );
}
