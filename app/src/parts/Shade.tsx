import type { Insets } from "../contract/safe-area";
import "../styles/shade.css";

const STRIPS = 24;

interface ShadeProps {
  /** The place and the colour. */
  look: string;
  /** How much of the colour there is at the top and at the bottom. */
  from: number;
  to: number;
  place?: Partial<Insets>;
}

/** A colour that fades from top to bottom. */
export function Shade({ look, from, to, place }: ShadeProps) {
  const height = `${100 / STRIPS}%`;
  return (
    <div className={`shade ${look}`} style={{ ...place }}>
      {Array.from({ length: STRIPS }, (_, at) => (
        <div
          key={at}
          className="shade-strip"
          style={{ height, opacity: from + ((to - from) * at) / (STRIPS - 1) }}
        />
      ))}
    </div>
  );
}
