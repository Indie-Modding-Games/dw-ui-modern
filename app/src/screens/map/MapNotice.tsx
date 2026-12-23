import { useEffect, useRef, useState } from "react";
import { useSetting } from "../../contract/game";
import { useNameOf } from "./map-texts";

const SHOWN_MS = 2200;

/** A line shown for a moment, each time the game says another. */
export function MapNotice() {
  const count = useSetting("world_map.notices") ?? 0;
  const seen = useRef(count);
  const [shown, setShown] = useState(false);
  const text = useNameOf("world_map.notice");
  useEffect(() => {
    if (count === seen.current) return undefined;
    seen.current = count;
    setShown(true);
    const timer = setTimeout(() => setShown(false), SHOWN_MS);
    return () => clearTimeout(timer);
  }, [count]);
  if (!shown || text === "") return null;
  return (
    <div className="map-notice-line">
      <div className="map-box map-notice">{text}</div>
    </div>
  );
}
