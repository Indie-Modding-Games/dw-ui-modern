import { useHostState } from "@adoriona/orion-react";
import door from "../../assets/minimap/door.png";
import moon from "../../assets/minimap/moon.png";
import northAstra from "../../assets/minimap/north_astra.png";
import northRetro from "../../assets/minimap/north_retro.png";
import sun from "../../assets/minimap/sun.png";
import { useMinimapCovered } from "../../contract/covered";
import { useQuery, useQueryPart } from "../../contract/query";
import { useText } from "../../contract/text";
import { useTouch } from "../../contract/touch";
import { type PerSkin, useSkin } from "../../skins/use-skin";
import { ClockTime } from "./ClockTime";

const PICTURE = "host:minimap";
const NORTH: PerSkin<string> = { pixel: northRetro, astra: northAstra };

/**
 * The ring is the day: from midnight at its lower left over noon at the top to midnight at its
 * lower right, with these degrees open at each side of the bottom.
 */
const GAP = 48;

const percent = (share: number): string => `${50 + 50 * share}%`;

/** The sun, or the moon at night, where the day is on the ring. */
function Orbit() {
  const hour = useQueryPart("clock.now", (clock) => clock.hour + clock.minute / 60) ?? 0;
  const night = useQueryPart("clock.now", (clock) => clock.phase === "night");
  const angle = ((GAP - 180 + (hour / 24) * (360 - 2 * GAP)) * Math.PI) / 180;
  return (
    <div className="minimap-orbit">
      <img
        className="minimap-hour"
        src={night ? moon : sun}
        style={{ left: percent(Math.sin(angle)), top: percent(-Math.cos(angle)) }}
      />
    </div>
  );
}

/** Where the way out beside the player leads. */
function WayOut({ to }: { to: string }) {
  const name = useText(to);
  return (
    <div className="minimap-way">
      <div className="minimap-exit minimap-plate">
        <div className="minimap-face">
          <img className="minimap-exit-door" src={door} />
          <span>{name}</span>
        </div>
      </div>
    </div>
  );
}

export function Minimap() {
  const minimap = useQuery("field.minimap");
  const name = useText(useHostState("host.map") ?? "");
  const north = useSkin(NORTH);
  const touch = useTouch();
  const covered = useMinimapCovered();
  if (!minimap?.shown) return null;
  return (
    <div
      className={`minimap ${minimap.size} ${touch ? "touched" : ""}`}
      style={{ opacity: minimap.covered || covered ? 0 : 1 }}
    >
      <div className="minimap-disc">
        <img className="minimap-picture" src={PICTURE} />
        <img className="minimap-north" src={north} />
        <Orbit />
        {minimap.exit && <WayOut to={minimap.exit} />}
      </div>
      <div className="minimap-plate">
        <div className="minimap-face">
          {name !== "" && <span className="minimap-name">{name}</span>}
          <span className="minimap-clock">
            <ClockTime />
          </span>
        </div>
      </div>
    </div>
  );
}
