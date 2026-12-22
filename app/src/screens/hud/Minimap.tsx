import { useHostState } from "@adoriona/orion-react";
import type { Answer } from "../../contract/names";
import { useQuery } from "../../contract/query";
import { useText } from "../../contract/text";
import { useClockTime } from "./clock-time";

const PICTURE = "host:minimap";

export function Minimap({ clock }: { clock: Answer<"clock.now"> }) {
  const minimap = useQuery("field.minimap");
  const name = useText(useHostState("host.map") ?? "");
  const north = useText("hud.minimap.north");
  const day = useText("hud.minimap.day", { day: clock.day });
  const time = useClockTime(clock);
  if (!minimap?.shown) return null;
  return (
    <div className={`minimap ${minimap.size} ${minimap.covered ? "o-0" : ""}`}>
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
        <span className="minimap-time">{time}</span>
      </div>
    </div>
  );
}
