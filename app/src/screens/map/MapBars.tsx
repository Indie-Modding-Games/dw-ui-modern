import { useHostState } from "@adoriona/orion-react";
import { useSetting } from "../../contract/game";
import { useQueryPart } from "../../contract/query";
import { useText } from "../../contract/text";
import { Key } from "../../parts/Prompt";
import { ClockTime } from "../hud/ClockTime";
import { MapIcon } from "./MapIcon";
import { UNKNOWN, useMates, useNameOf } from "./map-texts";
import { closeMap, goToLevel, LEVELS, type MapTool, pickTool } from "./tools";

const useLevel = () => useSetting("world_map.level") || "island";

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

function Levels() {
  const level = useLevel();
  const manyLands = useSetting("world_map.world") ?? false;
  const names = {
    world: useText("world_map.level_world"),
    island: useText("world_map.level_island"),
    zone: useText("world_map.level_zone"),
  };
  return (
    <div className="map-box map-foot map-levels">
      {LEVELS.filter((each) => each !== "world" || manyLands).map((each) => (
        <div
          key={each}
          className={`map-choice map-level ${each === level ? "chosen" : ""}`}
          onClick={() => goToLevel(each)}
        >
          {names[each]}
        </div>
      ))}
    </div>
  );
}

function useBackHint(): [action: string, text: string] {
  const pad = useHostState("host.device") === "gamepad";
  const level = useLevel();
  const card = useSetting("world_map.card") || "none";
  const back = pad ? "cancel" : "map_back";
  if (card !== "none") return [back, "world_map.release"];
  return level === "zone" ? [back, "world_map.zoom_out"] : ["world_map", "world_map.close"];
}

function Hints() {
  const pad = useHostState("host.device") === "gamepad";
  const level = useLevel();
  const picked = useMates()
    .filter((mate) => mate.picked)
    .at(-1);
  const goTo = useText("world_map.go_to", { name: picked?.name ?? "" });
  const enter = useText(level === "zone" ? "world_map.look" : "world_map.enter");
  const move = useText("world_map.move");
  const goal = useText("world_map.goal");
  const [back, backText] = useBackHint();
  const leave = useText(backText);
  return (
    <div className="map-box map-foot map-hints">
      <div className="map-hint">
        {pad ? (
          <Key action="nav_up" />
        ) : (
          <span className="key arrows">
            <MapIcon name="arrows" />
          </span>
        )}
        <span>{move}</span>
      </div>
      <div className="map-hint">
        <Key action="confirm" />
        <span>{picked ? goTo : enter}</span>
      </div>
      <div className="map-hint">
        <Key action="map_goal" />
        <span>{goal}</span>
      </div>
      <div className="map-hint last">
        <Key action={back} />
        <span>{leave}</span>
      </div>
    </div>
  );
}

interface ToolProps {
  tool: MapTool;
  icon: string;
  keyOf?: string;
  open?: boolean | null;
}

function Tool({ tool, icon, keyOf, open }: ToolProps) {
  return (
    <div className={`map-choice map-tool ${open ? "chosen" : ""}`} onClick={() => pickTool(tool)}>
      <MapIcon name={icon} />
      {keyOf && <Key action={keyOf} />}
    </div>
  );
}

function Tools() {
  const pad = useHostState("host.device") === "gamepad";
  return (
    <div className="map-box map-foot map-tools">
      <Tool tool="zoom_out" icon="minus" keyOf={pad ? "map_zoom_out" : undefined} />
      <Tool tool="zoom_in" icon="plus" keyOf={pad ? "map_zoom_in" : undefined} />
      <Tool tool="home" icon="home" keyOf="map_home" />
      <Tool
        tool="filters"
        icon="filters"
        keyOf="map_filters"
        open={useSetting("world_map.filters_open")}
      />
      <Tool
        tool="search"
        icon="search"
        keyOf="map_search"
        open={useSetting("world_map.search_open")}
      />
      <Tool
        tool="legend"
        icon="legend"
        keyOf="map_legend"
        open={useSetting("world_map.legend_open")}
      />
    </div>
  );
}

/** The levels, the keys and the tools along the foot of the map. */
export function MapFoot() {
  return (
    <div className="map-feet">
      <Levels />
      <Hints />
      <Tools />
    </div>
  );
}
