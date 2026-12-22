import { useHostState } from "@adoriona/orion-react";
import { useQuery, useQueryPart } from "../../contract/query";
import { useText } from "../../contract/text";
import { ClockTime } from "./ClockTime";

const PICTURE = "host:minimap";

export function Minimap() {
  const minimap = useQuery("field.minimap");
  const name = useText(useHostState("host.map") ?? "");
  const north = useText("hud.minimap.north");
  const today = useQueryPart("clock.now", (clock) => clock.day) ?? 0;
  const day = useText("hud.minimap.day", { day: today });
  if (!minimap?.shown) return null;
  return (
    <div className={`minimap ${minimap.size}`} style={{ opacity: minimap.covered ? 0 : 1 }}>
      {name !== "" && (
        <div className="minimap-name">
          <span>{name}</span>
        </div>
      )}
      <div className="minimap-disc">
        <img className="minimap-picture" src={PICTURE} />
        <div className="minimap-north">
          <span>{north}</span>
        </div>
      </div>
      <div className="minimap-clock">
        <span>{day}</span>
        <span className="minimap-time">
          <ClockTime />
        </span>
      </div>
    </div>
  );
}
