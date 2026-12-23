import { useHostState } from "@adoriona/orion-react";
import { memo, type ReactNode } from "react";
import { send, useSetting } from "../../contract/game";
import { usePlaces } from "../../contract/places";
import { OutlinedText } from "../../parts/OutlinedText";
import { MapIcon } from "./MapIcon";
import { type Mate, useMates, useName, useNameOf } from "./map-texts";
import { MapPortrait } from "./MapPortrait";
import { MapPlate, OwnPlate } from "./MapPlates";

const OUTLINE = 2;
const OWN_FACE = 24;
const MATE_FACE = 21.333;

/** The game gives places in pixels of the window. */
const usePixel = (): number => 1 / (useHostState("host.look")?.unit ?? 1);

interface PlaceName {
  text: string;
  left: number;
  top: number;
  size: number;
  look: string;
}

function Label({ text, left, top, size, look }: PlaceName) {
  return (
    <div className={`map-label ${look}`} style={{ left, top, fontSize: size }}>
      <OutlinedText text={useName(text)} line={OUTLINE} look="map-label-text" />
    </div>
  );
}

const rowsOf = (count: number): string[] => Array.from({ length: count }, (_, row) => `${row}`);

function Labels() {
  const pixel = usePixel();
  const rows = rowsOf(useSetting("world_map.labels") ?? 0);
  const names = usePlaces("world_map.label.<n>.name");
  const left = usePlaces("world_map.label.<n>.x");
  const top = usePlaces("world_map.label.<n>.y");
  const sizes = usePlaces("world_map.label.<n>.size");
  const dim = usePlaces("world_map.label.<n>.dim");
  return (
    <>
      {rows.map((row) => (
        <Label
          key={row}
          text={names.text(row)}
          left={left.number(row) * pixel}
          top={top.number(row) * pixel}
          size={sizes.number(row) * pixel}
          look={dim.on(row) ? "dim" : ""}
        />
      ))}
    </>
  );
}

function Badges() {
  const pixel = usePixel();
  const rows = rowsOf(useSetting("world_map.badges") ?? 0);
  const services = usePlaces("world_map.badge.<n>.service");
  const left = usePlaces("world_map.badge.<n>.x");
  const top = usePlaces("world_map.badge.<n>.y");
  const found = usePlaces("world_map.badge.<n>.found");
  return (
    <>
      {rows.map((row) => (
        <div
          key={row}
          className={`map-badge ${found.on(row) ? "found" : ""}`}
          style={{ left: left.number(row) * pixel, top: top.number(row) * pixel }}
        >
          <MapIcon name={services.text(row)} />
        </div>
      ))}
    </>
  );
}

interface StandProps {
  look: string;
  left: number;
  top: number;
  onChoose?: () => void;
  children: ReactNode;
}

/** A marker whose foot is its point of the map. */
function Stand({ look, left, top, onChoose, children }: StandProps) {
  return (
    <div className={`map-stand ${look}`} style={{ left, top }} onClick={onChoose}>
      <MapIcon name="shade" look="stand-shade" />
      <div className="stand-marker">
        <MapIcon name="pin" look="stand-pin" />
        <div className="stand-face" />
        {children}
      </div>
    </div>
  );
}

export const goTo = (mate: Mate): void => {
  if (mate.go) send("world_map_go_to", mate.id);
};

function Mates() {
  const pixel = usePixel();
  return (
    <>
      {useMates()
        .filter(({ shown }) => shown)
        .map((mate) => (
          <Stand
            key={mate.row}
            look={`friend player-${mate.row} ${mate.picked ? "picked" : ""} ${mate.fighting ? "fighting" : ""}`}
            left={mate.left * pixel}
            top={mate.top * pixel}
            onChoose={() => goTo(mate)}
          >
            <MapPortrait species={mate.species} size={MATE_FACE}>
              <span className="stand-letter">{[...mate.name][0]}</span>
            </MapPortrait>
          </Stand>
        ))}
    </>
  );
}

function Own() {
  const pixel = usePixel();
  const species = useSetting("world_map.partner") ?? "";
  const left = useSetting("world_map.me_x") ?? 0;
  const top = useSetting("world_map.me_y") ?? 0;
  return (
    <Stand look="own" left={left * pixel} top={top * pixel}>
      <MapPortrait species={species} size={OWN_FACE}>
        <MapIcon name="home" look="stand-dot" />
      </MapPortrait>
    </Stand>
  );
}

function Goal() {
  const pixel = usePixel();
  const shown = useSetting("world_map.goal") ?? false;
  const left = useSetting("world_map.goal_x") ?? 0;
  const top = useSetting("world_map.goal_y") ?? 0;
  if (!shown) return null;
  return (
    <div className="map-goal" style={{ left: left * pixel, top: top * pixel }}>
      <MapIcon name="flag" />
    </div>
  );
}

const Marks = memo(function Marks() {
  const pixel = usePixel();
  return (
    <>
      <Labels />
      <Badges />
      <Goal />
      <Mates />
      <Own />
      <OwnPlate pixel={pixel} known={useNameOf("world_map.me_key") !== ""} />
      <MapPlate pixel={pixel} />
    </>
  );
});

/** What stands on the map the game draws; it all moves with it. */
export function MapChart() {
  const pixel = usePixel();
  const across = useSetting("world_map.pan_x") ?? 0;
  const down = (useSetting("world_map.pan_y") ?? 0) + (useSetting("world_map.top") ?? 0);
  return (
    <div
      className="map-chart"
      style={{ transform: `translate(${across * pixel}px, ${down * pixel}px)` }}
    >
      <Marks />
    </div>
  );
}
