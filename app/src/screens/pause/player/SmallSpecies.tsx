import { memo } from "react";
import { PackIcon } from "../../../parts/PackIcon";

const PIXELS = 16;
/** An icon changes its picture every half turn, each a little after the one before. */
const TURN = 20;
const STAGGER = 3;

/** The steps a second of the small pictures. */
export const ICON_RATE = 20;

export const isSecondIdle = (tick: number, at: number): boolean =>
  (tick + at * STAGGER) % TURN >= TURN / 2;

const greyed = (source: string) => `${source}${source.includes("?") ? "&" : "?"}tone=grey`;

interface SmallSpeciesProps {
  source: string;
  left: number;
  top: number;
  size: number;
  /** The other of its two pictures. */
  second?: boolean;
  grey?: boolean;
}

export const SmallSpecies = memo(function SmallSpecies({
  source,
  left,
  top,
  size,
  second = false,
  grey = false,
}: SmallSpeciesProps) {
  if (source === "") return null;
  return (
    <PackIcon
      icon={`/${grey ? greyed(source) : source}`}
      rect={`${left + (second ? PIXELS : 0)} ${top} ${PIXELS} ${PIXELS}`}
      size={size}
    />
  );
});
