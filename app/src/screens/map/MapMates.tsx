import { send } from "../../contract/game";
import { useText } from "../../contract/text";
import { type Mate, useMates } from "./map-texts";
import { MapPortrait } from "./MapPortrait";

const FACE = 18.7;

function MateRow({ mate }: { mate: Mate }) {
  const fighting = useText("world_map.fighting");
  return (
    <div
      className={`map-choice map-mate ${mate.picked ? "chosen" : ""}`}
      onClick={() => send("world_map_player", mate.row)}
    >
      <div className="mate-face">
        <MapPortrait species={mate.species} size={FACE}>
          <span>{[...mate.name][0]}</span>
        </MapPortrait>
      </div>
      <span>{mate.fighting ? `${mate.name} (${fighting})` : mate.name}</span>
    </div>
  );
}

/** The other players of the co-op game. */
export function MapMates() {
  const mates = useMates();
  if (mates.length === 0) return null;
  return (
    <div className="map-box map-mates">
      {mates.map((mate) => (
        <MateRow key={mate.row} mate={mate} />
      ))}
    </div>
  );
}
