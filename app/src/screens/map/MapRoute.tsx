import { useSetting } from "../../contract/game";
import { useText, useTexts } from "../../contract/text";
import { MapIcon } from "./MapIcon";
import { LIST, UNKNOWN, useNameOf, wordsOf } from "./map-texts";
import { pickTool } from "./tools";

/** The way to the goal: its name and how far it is. */
export function MapRoute() {
  const shown = useSetting("world_map.route") ?? false;
  const count = useSetting("world_map.route_steps") ?? 0;
  const kinds = wordsOf(useSetting("world_map.route_kinds")).map((kind) => `world_map.way.${kind}`);
  const name = useNameOf("world_map.route_key") || UNKNOWN;
  const steps = useText(count === 1 ? "world_map.route_step" : "world_map.route_steps", { count });
  const others = useTexts(kinds).filter((text) => text !== "");
  if (!shown) return null;
  return (
    <div className="map-route-line">
      <div className="map-box map-route">
        <MapIcon name="flag" look="goal" />
        <span className="route-name">{name}</span>
        <span>{[steps, ...others].join(LIST)}</span>
        <div className="map-choice map-tool" onClick={() => pickTool("clear_goal")}>
          <MapIcon name="close" />
        </div>
      </div>
    </div>
  );
}
