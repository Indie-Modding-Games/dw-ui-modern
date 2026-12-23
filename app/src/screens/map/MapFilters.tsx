import { send, useSetting } from "../../contract/game";
import { usePlaces } from "../../contract/places";
import { useTexts } from "../../contract/text";
import { MapIcon } from "./MapIcon";
import { serviceKey } from "./map-texts";

/** The services the player can look for. */
export function MapFilters() {
  const open = useSetting("world_map.filters_open") ?? false;
  const count = useSetting("world_map.filters") ?? 0;
  const ids = usePlaces("world_map.filter.<n>.id");
  const counts = usePlaces("world_map.filter.<n>.count");
  const on = usePlaces("world_map.filter.<n>.on");
  const focus = usePlaces("world_map.filter.<n>.focus");
  const rows = Array.from({ length: count }, (_, row) => `${row}`);
  const names = useTexts(rows.map((row) => serviceKey(ids.text(row))));
  if (!open) return null;
  return (
    <div className="map-box map-filters">
      {rows.map((row, at) => (
        <div
          key={row}
          className={`map-choice map-filter ${on.on(row) ? "chosen" : ""} ${focus.on(row) ? "chosen focused" : ""}`}
          onClick={() => send("world_map_filter", at)}
        >
          <MapIcon name={ids.text(row)} />
          <span className="service-name">{names[at]}</span>
          <span className="map-aside">{counts.number(row)}</span>
        </div>
      ))}
    </div>
  );
}
