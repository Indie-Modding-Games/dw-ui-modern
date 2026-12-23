import type { ReactNode } from "react";
import { send, useSetting } from "../../contract/game";
import { usePlaces } from "../../contract/places";
import { useText } from "../../contract/text";
import { goTo } from "./MapChart";
import { MapIcon } from "./MapIcon";
import { LIST, UNKNOWN, useMates, useName, useNameOf, useServices, wordsOf } from "./map-texts";
import { pickTool } from "./tools";

const GOALS: Record<string, string> = {
  set: "world_map.goal_set",
  clear: "world_map.goal_clear",
};

/** What is told under a place's name: where it lies and how many maps it has. */
function usePlaceNote(): string {
  const note = useSetting("world_map.card_note") ?? "";
  const maps = useSetting("world_map.card_maps") ?? 0;
  const of = useNameOf("world_map.card_of");
  const unknown = useText("world_map.legend_unknown");
  const lies = note === "below" || note === "inside";
  const where = useText(lies ? `world_map.${note}` : "", { name: of || UNKNOWN });
  const count = useText("world_map.maps", { count: maps });
  const told =
    note === "unvisited" || note === "next"
      ? [of, unknown]
      : [lies ? where : of, maps > 1 ? count : ""];
  return told.filter((text) => text !== "").join(LIST);
}

function About({ kind }: { kind: string }) {
  const note = useSetting("world_map.card_note") ?? "";
  const about = useSetting("world_map.card_about") ?? "";
  const missing = kind === "zone" && (note === "next" || note === "unknown");
  const text = useName(missing ? `world_map.about_${note}` : about);
  return text === "" ? null : <div className="card-about">{text}</div>;
}

function Progress({ kind }: { kind: string }) {
  const done = useSetting("world_map.card_done") ?? 0;
  const total = useSetting("world_map.card_total") ?? 0;
  const places = total === 1 ? "world_map.place_visited" : "world_map.places_visited";
  const text = useText(kind === "land" ? "world_map.zones_found" : places, { done, total });
  if (kind === "place" || total === 0) return null;
  return (
    <>
      <div className="card-aside">{text}</div>
      <div className="card-bar">
        <div className="card-fill" style={{ width: `${(done / total) * 100}%` }} />
      </div>
    </>
  );
}

function Services() {
  const services = wordsOf(useSetting("world_map.card_services"));
  const names = useServices(services.join(","));
  if (services.length === 0) return null;
  return (
    <div className="card-services">
      {services.map((service, at) => (
        <div key={service} className="card-service">
          <MapIcon name={service} />
          <span>{names[at]}</span>
        </div>
      ))}
    </div>
  );
}

function Way({ row, name, kind, side }: { row: number; name: string; kind: string; side: string }) {
  const how = useText(kind === "walk" ? `world_map.side.${side}` : `world_map.way.${kind}`);
  return (
    <div className="map-choice card-way" onClick={() => send("world_map_way", row)}>
      <MapIcon name="arrow" side={side} />
      <span className="exit-name">{useName(name) || UNKNOWN}</span>
      <span className="map-aside small">{how}</span>
    </div>
  );
}

function Ways() {
  const names = usePlaces("world_map.way.<n>.name");
  const kinds = usePlaces("world_map.way.<n>.kind");
  const sides = usePlaces("world_map.way.<n>.side");
  const rows = Array.from({ length: useSetting("world_map.ways") ?? 0 }, (_, row) => row);
  const title = useText("world_map.card_exits");
  if (rows.length === 0) return null;
  return (
    <>
      <div className="card-aside">{title}</div>
      {rows.map((row) => (
        <Way
          key={row}
          row={row}
          name={names.text(`${row}`)}
          kind={kinds.text(`${row}`)}
          side={sides.text(`${row}`)}
        />
      ))}
    </>
  );
}

function Act({ onChoose, children }: { onChoose: () => void; children: ReactNode }) {
  return (
    <div className="map-choice card-act" onClick={onChoose}>
      {children}
    </div>
  );
}

function Acts() {
  const enter = useText("world_map.enter");
  const goal = useText(GOALS[useSetting("world_map.card_goal") ?? ""] ?? "");
  const mate = useMates()[useSetting("world_map.card_player") ?? -1];
  const join = useText("world_map.go_to", { name: mate?.name ?? "" });
  return (
    <div className="card-acts">
      {useSetting("world_map.card_enter") && <Act onChoose={() => pickTool("enter")}>{enter}</Act>}
      {goal !== "" && <Act onChoose={() => pickTool("goal")}>{goal}</Act>}
      {mate && <Act onChoose={() => goTo(mate)}>{join}</Act>}
    </div>
  );
}

/** What the game tells of the place, the zone or the land the player chose. */
export function MapCard() {
  const kind = useSetting("world_map.card") || "none";
  const name = useNameOf("world_map.card_key") || UNKNOWN;
  const note = usePlaceNote();
  const bird = useText("world_map.card_bird");
  const flies = useSetting("world_map.card_bird") ?? false;
  if (kind === "none") return null;
  return (
    <div className="map-box map-card">
      <div className="map-choice map-tool card-close" onClick={() => pickTool("close_card")}>
        <MapIcon name="close" />
      </div>
      <div className="place-title">{name}</div>
      {kind === "place" && note !== "" && <div className="card-note">{note}</div>}
      <About kind={kind} />
      <Progress kind={kind} />
      <Services />
      <Ways />
      {flies && <div className="card-aside">{bird}</div>}
      <Acts />
    </div>
  );
}
