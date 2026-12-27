import { MapIcon } from "../map/MapIcon";
import { pressed } from "./Controls";

interface RailProps {
  top: number;
  shown: number;
  /** How many rows are out of sight. */
  most: number;
  onTurn: (by: number) => void;
}

/** The bar beside a list that is longer than its place, with an arrow at each end. */
export function Rail({ top, shown, most, onTurn }: RailProps) {
  if (most === 0) return null;
  const percent = (rows: number) => `${(rows / (shown + most)) * 100}%`;
  return (
    <div className="dev-rail">
      <div className="dev-turn" onClick={pressed(() => onTurn(-1))}>
        <MapIcon name="arrow" side="north" />
      </div>
      <div className="dev-track">
        <div className="dev-thumb" style={{ top: percent(top), height: percent(shown) }} />
      </div>
      <div className="dev-turn" onClick={pressed(() => onTurn(1))}>
        <MapIcon name="arrow" side="south" />
      </div>
    </div>
  );
}
