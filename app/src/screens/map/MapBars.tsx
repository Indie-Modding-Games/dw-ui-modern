import { useSetting } from "../../contract/game";
import { useQueryPart } from "../../contract/query";
import { useText } from "../../contract/text";
import { ClockTime } from "../hud/ClockTime";
import { MapIcon } from "./MapIcon";
import { UNKNOWN, useNameOf } from "./map-texts";
import { closeMap, goToLevel } from "./tools";

export const useLevel = () => useSetting("world_map.level") || "island";

/** The lands, the land and the zone in view, one inside the other. */
export function MapCrumbs() {
  const level = useLevel();
  const manyLands = useSetting("world_map.world") ?? false;
  const world = useText("world_map.level_world");
  const land = useNameOf("world_map.land_key");
  const zone = useNameOf("world_map.zone_key") || UNKNOWN;
  const crumbs = [
    { level: "world" as const, name: manyLands ? world : "", go: true },
    { level: "island" as const, name: level === "world" ? "" : land, go: true },
    { level: "zone" as const, name: level === "zone" ? zone : "", go: false },
  ].filter(({ name }) => name !== "");
  return (
    <div className="map-box map-top">
      {crumbs.map(({ level: of, name, go }, at) => (
        <div key={of} className="map-line">
          {at > 0 && <span className="crumb-turn">›</span>}
          <span
            className={`crumb ${of === level ? "chosen" : ""}`}
            onClick={go ? () => goToLevel(of) : undefined}
          >
            {name}
          </span>
        </div>
      ))}
    </div>
  );
}

export function MapClock() {
  const day = useQueryPart("clock.now", (clock) => clock.day) ?? 0;
  const night = useQueryPart("clock.now", (clock) => clock.night) ?? false;
  return (
    <div className="map-box map-clock">
      <span>{useText("hud.minimap.day", { day })}</span>
      <span className="map-time">
        <ClockTime />
      </span>
      <MapIcon name={night ? "moon" : "sun"} look="amber" />
    </div>
  );
}

export function MapClose() {
  return (
    <div className="map-box map-close" onClick={closeMap}>
      <MapIcon name="close" />
    </div>
  );
}
