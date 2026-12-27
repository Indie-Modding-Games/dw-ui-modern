import { useHostState } from "@adoriona/orion-react";
import { useEffect } from "react";
import { tell, useSetting, useStep } from "../../contract/game";
import { useTouch } from "../../contract/touch";
import { usePlaces } from "../../contract/places";
import { useTexts } from "../../contract/text";
import { textWidth } from "../../parts/text-width";
import { SafeArea } from "../../parts/SafeArea";
import "../../styles/world-map.css";
import "../../styles/world-map-card.css";
import "../../styles/world-map-marks.css";
import "../../styles/world-map-shape.css";
import { MapClock, MapClose, MapCrumbs } from "./MapBars";
import { MapCard } from "./MapCard";
import { MapChart } from "./MapChart";
import { MapFilters } from "./MapFilters";
import { MapFoot } from "./MapFoot";
import { MapLegend } from "./MapLegend";
import { MapMates } from "./MapMates";
import { MapNotice } from "./MapNotice";
import { MapRoute } from "./MapRoute";
import { MapSearch } from "./MapSearch";
import { stepOnMap } from "./tools";

/** What the game draws of the map takes these: accent, ring, road, its edge and the sea, then saturation, contrast and
 * the size of the names. */
const LOOK = "ffb44dff 10161dff ffffffff 1a2430ff 1b6f8f00 1 1 0.86";
/** The classes of the panels, over which the map does not take the pointer. */
const PANELS =
  "map-top map-clock map-close map-mates map-route map-levels map-legend map-hints map-tools map-filters map-card " +
  "map-search player-0 player-1 player-2";

/** The game places the names, and needs to know how wide each one is. */
function useMeasuredNames(): void {
  const ids = usePlaces("world_map.name.<n>.id");
  const keys = usePlaces("world_map.name.<n>.key");
  const rows = Array.from({ length: useSetting("world_map.names") ?? 0 }, (_, row) => `${row}`);
  const names = useTexts(rows.map((row) => keys.text(row))).map((name) => name.trim());
  const ready = names.every((name) => name !== "");
  const report = rows
    .map((row, at) => `${ids.text(row)}\t${textWidth(names[at]!).toFixed(3)}\t${names[at]}`)
    .join("\n");
  useEffect(() => {
    if (ready) tell("report.world_map.names", { value: report });
  }, [ready, report]);
}

/** Over the map the game draws: its names and marks, and what the player does with it. */
export function WorldMap() {
  const { width = 1, height = 0 } = useHostState("host.look") ?? {};
  const touch = useTouch();
  useEffect(() => {
    tell("report.world_map.look", { value: LOOK });
    tell("report.world_map.panels", { value: PANELS });
    tell("report.world_map.fingers", { value: "own" });
  }, []);
  const upright = height > width;
  useMeasuredNames();
  useStep(stepOnMap);
  return (
    <div
      className={`world-map ${touch ? "touch" : ""} ${upright ? "upright" : ""}`}
      style={upright ? { fontSize: width / 100 } : undefined}
    >
      <MapChart />
      <SafeArea>
        <MapCrumbs />
        <MapClock />
        <MapClose />
        <MapMates />
        <MapLegend />
        <MapFoot />
        <MapFilters />
        <MapCard />
      </SafeArea>
      <SafeArea centred>
        <MapRoute />
        <MapSearch />
        <MapNotice />
      </SafeArea>
    </div>
  );
}
