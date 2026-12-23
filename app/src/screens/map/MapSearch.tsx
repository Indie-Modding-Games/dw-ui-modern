import { useHostState } from "@adoriona/orion-react";
import { send, useSetting } from "../../contract/game";
import { usePlaces } from "../../contract/places";
import { useText } from "../../contract/text";
import { useTicks } from "../../parts/use-ticks";
import { MapIcon } from "./MapIcon";
import { UNKNOWN, useName } from "./map-texts";

const BLINKS = 2;

function Caret() {
  const tick = useTicks(BLINKS, true);
  return <span className={`search-caret ${tick % 2 === 0 ? "" : "off"}`}>_</span>;
}

/** The letters that may come next, to write with the pad. */
function Letters({ erase }: { erase: boolean }) {
  const count = useSetting("world_map.letters") ?? 0;
  const letters = usePlaces("world_map.letter.<n>.text");
  const focus = usePlaces("world_map.letter.<n>.focus");
  const rows = Array.from({ length: count }, (_, row) => `${row}`);
  return (
    <div className="search-letters">
      {rows.map((row) => (
        <div
          key={row}
          className={`map-choice search-letter ${focus.on(row) ? "chosen" : ""}`}
          onClick={() => send("world_map_write", letters.text(row))}
        >
          {letters.text(row) === " " ? "_" : letters.text(row)}
        </div>
      ))}
      {erase && (
        <div className="map-choice search-letter" onClick={() => send("world_map_write", "")}>
          {"<"}
        </div>
      )}
    </div>
  );
}

interface ResultProps {
  row: number;
  name: string;
  zone: string;
  focused: boolean;
}

function Result({ row, name, zone, focused }: ResultProps) {
  const isZone = useText("world_map.level_zone");
  return (
    <div
      className={`map-choice search-result ${focused ? "chosen" : ""}`}
      onClick={() => send("world_map_result", row)}
    >
      <span>{useName(name) || UNKNOWN}</span>
      <span className="map-aside small">{useName(zone) || isZone}</span>
    </div>
  );
}

function Found() {
  const names = usePlaces("world_map.result.<n>.name");
  const zones = usePlaces("world_map.result.<n>.zone");
  const focus = usePlaces("world_map.result.<n>.focus");
  const rows = Array.from({ length: useSetting("world_map.results") ?? 0 }, (_, row) => row);
  return (
    <>
      {rows.map((row) => (
        <Result
          key={row}
          row={row}
          name={names.text(`${row}`)}
          zone={zones.text(`${row}`)}
          focused={focus.on(`${row}`)}
        />
      ))}
    </>
  );
}

/** Finding a place by its name. */
export function MapSearch() {
  const open = useSetting("world_map.search_open") ?? false;
  const text = useSetting("world_map.search_text") ?? "";
  const results = useSetting("world_map.results") ?? 0;
  const pad = useHostState("host.device") === "gamepad";
  const ask = useText("world_map.search_prompt");
  const none = useText("world_map.search_none");
  if (!open) return null;
  return (
    <div className="map-search-line">
      <div className="map-box map-search">
        <div className="search-line">
          <MapIcon name="search" />
          <span className={`search-text ${text === "" ? "ask" : ""}`}>
            {text === "" ? ask : text}
          </span>
          <Caret />
        </div>
        {pad && <Letters erase={text !== ""} />}
        <Found />
        {text !== "" && results === 0 && <div className="search-none">{none}</div>}
      </div>
    </div>
  );
}
