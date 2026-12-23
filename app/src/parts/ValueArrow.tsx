import type { MouseEvent } from "react";
import "../styles/value-arrow.css";

type Way = "left" | "right";

export function ArrowLines({ to }: { to: Way }) {
  return (
    <div className={`arrow-lines ${to}`}>
      <div className="arrow-line shaft" />
      <div className="arrow-line upper" />
      <div className="arrow-line lower" />
    </div>
  );
}

/** An arrow key of the keyboard. */
export function ArrowKey({ to }: { to: Way }) {
  return (
    <div className="key arrow-key">
      <ArrowLines to={to} />
    </div>
  );
}

interface ValueArrowProps {
  to: Way;
  onPress: () => void;
  ended?: boolean;
}

/** The arrow at a side of a value that changes in its row. */
export function ValueArrow({ to, onPress, ended = false }: ValueArrowProps) {
  const press = (event: MouseEvent) => {
    event.stopPropagation();
    onPress();
  };
  return (
    <div className={`arrow ${to} ${ended ? "ended" : ""}`} onClick={press}>
      <ArrowLines to={to} />
    </div>
  );
}
