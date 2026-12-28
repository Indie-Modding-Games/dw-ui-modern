import type { ReactNode } from "react";
import "../styles/floating-number.css";
import { Glyph, isGlyph } from "./Glyph";
import { OutlinedText } from "./OutlinedText";

const LINE = 2;

/** A place on the scene in percent, and how far the number has moved from it. */
export interface FloatingPlace {
  left: number;
  top: number;
  across: number;
  down: number;
}

interface FloatingNumberProps {
  place: FloatingPlace;
  value: number;
  /** What the number does to who it is over. */
  kind: "" | "poison" | "gain";
  /** What the number heals or raises, as "hp"; "" with none. */
  icon: string;
  /** What follows the digits. */
  children?: ReactNode;
}

/** A number that rises from a fighter. */
export function FloatingNumber({ place, value, kind, icon, children }: FloatingNumberProps) {
  const glyph = `number-${icon}`;
  return (
    <div className="floating-place" style={{ left: `${place.left}%`, top: `${place.top}%` }}>
      <div className={`floating-number ${kind}`} style={{ left: place.across, top: place.down }}>
        {isGlyph(glyph) && <Glyph name={glyph} look="floating-icon" />}
        {[...`${Math.floor(value)}`].map((digit, at) => (
          <OutlinedText key={at} text={digit} line={LINE} look="floating-digit" />
        ))}
        {children}
      </div>
    </div>
  );
}
