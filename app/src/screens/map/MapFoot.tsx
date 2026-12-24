import { useHostState } from "@adoriona/orion-react";
import { useSetting } from "../../contract/game";
import { useText } from "../../contract/text";
import { ButtonArt } from "../../parts/SmallKey";
import { Key } from "../../parts/Prompt";
import { type FootHint, KEY_ART, useFootLetters, useIsDrawnHere } from "./foot-room";
import { useLevel } from "./MapBars";
import { MapIcon } from "./MapIcon";
import { useMates } from "./map-texts";
import { goToLevel, LEVELS, type MapTool, pickTool } from "./tools";

interface ToolLook {
  tool: MapTool;
  icon: string;
  action: string;
  /** Its own sign says which key it is, but not which button of a pad. */
  onPadOnly?: boolean;
  opens?: `world_map.${"filters" | "search" | "legend"}_open`;
}

const TOOLS: readonly ToolLook[] = [
  { tool: "zoom_out", icon: "minus", action: "map_zoom_out", onPadOnly: true },
  { tool: "zoom_in", icon: "plus", action: "map_zoom_in", onPadOnly: true },
  { tool: "home", icon: "home", action: "map_home" },
  { tool: "filters", icon: "filters", action: "map_filters", opens: "world_map.filters_open" },
  { tool: "search", icon: "search", action: "map_search", opens: "world_map.search_open" },
  { tool: "legend", icon: "legend", action: "map_legend", opens: "world_map.legend_open" },
];
const MOVE = "nav_up";

const usePad = () => useHostState("host.device") === "gamepad";

/** A pad's button with a long name is drawn, as the names take more room than there is. */
function FootKey({ action }: { action: string }) {
  if (useIsDrawnHere(action)) return <ButtonArt action={action} height={KEY_ART} />;
  return <Key action={action} />;
}

function useLevels() {
  const manyLands = useSetting("world_map.world") ?? false;
  const names = {
    world: useText("world_map.level_world"),
    island: useText("world_map.level_island"),
    zone: useText("world_map.level_zone"),
  };
  return LEVELS.filter((level) => level !== "world" || manyLands).map((level) => ({
    level,
    name: names[level],
  }));
}

function Levels({ levels }: { levels: ReturnType<typeof useLevels> }) {
  const shown = useLevel();
  return (
    <div className="map-box map-foot map-levels">
      {levels.map(({ level, name }) => (
        <div
          key={level}
          className={`map-choice map-level ${level === shown ? "chosen" : ""}`}
          onClick={() => goToLevel(level)}
        >
          {name}
        </div>
      ))}
    </div>
  );
}

function useBackHint(): FootHint {
  const pad = usePad();
  const level = useLevel();
  const card = useSetting("world_map.card") || "none";
  const release = useText("world_map.release");
  const out = useText("world_map.zoom_out");
  const close = useText("world_map.close");
  const back = pad ? "cancel" : "map_back";
  if (card !== "none") return { action: back, text: release };
  return level === "zone" ? { action: back, text: out } : { action: "world_map", text: close };
}

function useHints(): readonly FootHint[] {
  const level = useLevel();
  const picked = useMates()
    .filter((mate) => mate.picked)
    .at(-1);
  const goTo = useText("world_map.go_to", { name: picked?.name ?? "" });
  const enter = useText(level === "zone" ? "world_map.look" : "world_map.enter");
  return [
    { action: MOVE, text: useText("world_map.move") },
    { action: "confirm", text: picked ? goTo : enter },
    { action: "map_goal", text: useText("world_map.goal") },
    useBackHint(),
  ];
}

function Hints({ hints }: { hints: readonly FootHint[] }) {
  const pad = usePad();
  return (
    <div className="map-box map-foot map-hints">
      {hints.map(({ action, text }, at) => (
        <div key={at} className={`map-hint ${at === hints.length - 1 ? "last" : ""}`}>
          {action === MOVE && !pad ? (
            <span className="key arrows">
              <MapIcon name="arrows" />
            </span>
          ) : (
            <FootKey action={action} />
          )}
          <span>{text}</span>
        </div>
      ))}
    </div>
  );
}

function Tool({ tool, icon, action, onPadOnly, opens }: ToolLook) {
  const pad = usePad();
  const open = useSetting(opens ?? "world_map.filters_open") && opens !== undefined;
  return (
    <div className={`map-choice map-tool ${open ? "chosen" : ""}`} onClick={() => pickTool(tool)}>
      <MapIcon name={icon} />
      {(pad || !onPadOnly) && <FootKey action={action} />}
    </div>
  );
}

/** The levels, the keys and the tools along the foot of the map. */
export function MapFoot() {
  const pad = usePad();
  const levels = useLevels();
  const hints = useHints();
  const fontSize = useFootLetters({
    levels: levels.map(({ name }) => name),
    hints,
    tools: TOOLS.map(({ action, onPadOnly }) => (pad || !onPadOnly ? action : "")),
  });
  return (
    <div className="map-feet" style={fontSize ? { fontSize } : undefined}>
      <Levels levels={levels} />
      <Hints hints={hints} />
      <div className="map-box map-foot map-tools">
        {TOOLS.map((tool) => (
          <Tool key={tool.tool} {...tool} />
        ))}
      </div>
    </div>
  );
}
