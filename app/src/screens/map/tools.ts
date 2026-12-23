import { send } from "../../contract/game";

export type MapTool =
  | "zoom_in"
  | "zoom_out"
  | "home"
  | "filters"
  | "search"
  | "legend"
  | "goal"
  | "friend"
  | "enter"
  | "close_card"
  | "clear_goal";

export const pickTool = (tool: MapTool): void => send("world_map_tool", tool);
export const closeMap = (): void => send("world_map_action", "menu");

export const LEVELS = ["world", "island", "zone"] as const;
export const goToLevel = (level: (typeof LEVELS)[number]): void =>
  send("world_map_level", LEVELS.indexOf(level));

const TOOL_STEPS: Record<string, MapTool> = {
  map_zoom_in: "zoom_in",
  map_zoom_out: "zoom_out",
  map_home: "home",
  map_goal: "goal",
  map_filters: "filters",
  map_search: "search",
  map_legend: "legend",
  map_friend: "friend",
};
const MOVES = new Set(["up", "down", "left", "right", "confirm", "cancel"]);

/** What a step of the player does on the map; the game moves everything itself. */
export function stepOnMap(step: string): void {
  const tool = TOOL_STEPS[step];
  if (tool) send("world_map_tool", tool);
  else if (step === "map_back") send("world_map_action", "cancel");
  else if (step === "menu") closeMap();
  else if (MOVES.has(step)) send("world_map_action", step);
}
