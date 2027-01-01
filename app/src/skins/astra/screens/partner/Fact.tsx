import { FitText } from "../../../../parts/FitText";

const LETTERS = 23;

interface FactProps {
  label: string;
  value: string;
  /** The room of the value, in dp. */
  room?: number;
  look?: string;
}

/** What something is, and how it stands, at the two ends of a line. */
export function Fact({ label, value, room = 120, look = "" }: FactProps) {
  return (
    <div className={`astra-fact ${look}`}>
      <span className="astra-fact-label">{label}</span>
      <div className="astra-fact-value" style={{ width: room }}>
        <FitText text={value} room={room} size={LETTERS} held="right" />
      </div>
    </div>
  );
}
