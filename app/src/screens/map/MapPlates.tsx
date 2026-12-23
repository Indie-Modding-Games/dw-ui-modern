import { useSetting } from "../../contract/game";
import { useText } from "../../contract/text";
import { UNKNOWN, useNameOf, useServices } from "./map-texts";

const MOST_SERVICES = 3;
const NOTES: Record<string, string> = {
  next: "world_map.note_next",
  unknown: "world_map.note_unknown",
  unvisited: "world_map.legend_unknown",
  visited: "world_map.note_visited",
  all_visited: "world_map.note_all",
};

/** Where the player is; it shrinks to the name after a while. */
export function OwnPlate({ pixel, known }: { pixel: number; known: boolean }) {
  const full = useSetting("world_map.me_full") ?? false;
  const shown = useSetting("world_map.me_plate") ?? false;
  const left = useSetting("world_map.me_plate_x") ?? 0;
  const top = useSetting("world_map.me_plate_y") ?? 0;
  const name = useNameOf("world_map.me_key");
  const note = useText("world_map.legend_here");
  if (!shown || !known) return null;
  return (
    <div
      className={`map-plate me-plate ${full ? "" : "tag"}`}
      style={{ left: left * pixel, top: top * pixel }}
    >
      {full && <div className="plate-note">{note}</div>}
      <div className="plate-name">{name}</div>
    </div>
  );
}

function usePlateNote(): string {
  const note = useSetting("world_map.plate_note") ?? "";
  const done = useSetting("world_map.plate_done") ?? 0;
  const total = useSetting("world_map.plate_total") ?? 0;
  const some = useText("world_map.places", { done, total });
  const said = useText(NOTES[note] ?? "");
  const services = useServices(useSetting("world_map.plate_services"));
  if (note === "some") return some;
  return NOTES[note] ? said : services.slice(0, MOST_SERVICES).join(", ");
}

/** What the pointed place is. */
export function MapPlate({ pixel }: { pixel: number }) {
  const shown = useSetting("world_map.plate") ?? false;
  const left = useSetting("world_map.plate_x") ?? 0;
  const top = useSetting("world_map.plate_y") ?? 0;
  const name = useNameOf("world_map.plate_key") || UNKNOWN;
  const note = usePlateNote();
  if (!shown) return null;
  return (
    <div className="map-plate plate" style={{ left: left * pixel, top: top * pixel }}>
      <div className="plate-name">{name}</div>
      {note !== "" && <div className="plate-note">{note}</div>}
    </div>
  );
}
