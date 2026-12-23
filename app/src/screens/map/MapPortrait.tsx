import type { ReactNode } from "react";
import { useMemo } from "react";
import { usePlaces } from "../../contract/places";
import { PackIcon } from "../../parts/PackIcon";

const SIDE = 16;

interface MapPortraitProps {
  species: string;
  size: number;
  /** When the species has no picture. */
  children: ReactNode;
}

/** The small picture of a species, from the player's chart. */
export function MapPortrait({ species, size, children }: MapPortraitProps) {
  const ids = usePlaces("player.chart.<n>.id");
  const sources = usePlaces("player.chart.<n>.source");
  const numbers = usePlaces("player.chart.<n>.<id>");
  const at = useMemo(() => {
    const rows = Array.from({ length: ids.rows }, (_, row) => `${row}`);
    return species === "" ? undefined : rows.find((row) => ids.text(row) === species);
  }, [ids, species]);
  if (at === undefined) return <>{children}</>;
  const rect = `${numbers.number(`${at}.u`)} ${numbers.number(`${at}.v`)} ${SIDE} ${SIDE}`;
  return (
    <div className="map-portrait">
      <PackIcon icon={sources.text(at)} rect={rect} size={size} />
    </div>
  );
}
