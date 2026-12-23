import type { ReactNode } from "react";
import { useSetting } from "../../contract/game";
import { useText } from "../../contract/text";
import { MapIcon } from "./MapIcon";

function Row({ text, children }: { text: string; children: ReactNode }) {
  return (
    <div className="legend-row">
      <div className="legend-sample">{children}</div>
      <span>{useText(`world_map.legend_${text}`)}</span>
    </div>
  );
}

function Point({ look = "", children }: { look?: string; children?: ReactNode }) {
  return (
    <div className={`legend-point ${look}`}>{children ?? <div className="legend-core" />}</div>
  );
}

/** What the roads and the points of the map mean, drawn as the game draws them. */
export function MapLegend() {
  const open = useSetting("world_map.legend_open") ?? false;
  const level = useSetting("world_map.level");
  const below = useSetting("world_map.below") ?? false;
  if (!open || level === "world") return null;
  return (
    <div className="map-box map-legend">
      <Row text="road">
        <div className="legend-road" />
      </Row>
      <Row text="tunnel">
        <div className="legend-dash" />
        <div className="legend-dash" />
      </Row>
      <Row text="sea">
        <div className="legend-drop" />
        <div className="legend-drop" />
        <div className="legend-drop" />
      </Row>
      <Row text="lift">
        <Point look="door">
          <MapIcon name="lift" />
        </Point>
      </Row>
      <Row text="visited">
        <Point />
      </Row>
      <Row text="exit">
        <Point look="next" />
      </Row>
      {below && (
        <Row text="below">
          <Point>
            <MapIcon name="below" />
          </Point>
        </Row>
      )}
      <Row text="unknown">
        <Point look="unvisited" />
      </Row>
    </div>
  );
}
