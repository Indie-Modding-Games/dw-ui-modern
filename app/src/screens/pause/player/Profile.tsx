import { useQuery } from "../../../contract/query";
import { useText } from "../../../contract/text";
import { FitText } from "../../../parts/FitText";
import { Rule } from "./Rules";
import { ToolSlots } from "./ToolSlots";
import { useRank } from "./use-rank";

const MINUTE = 60;
const HOUR = 60 * MINUTE;
/** A longer name takes a wider box. */
const SHORT_NAME = 6;
const LETTERS = 30;

type LineName = "name" | "level" | "raised" | "bits" | "time" | "items" | "medals";
type Room = readonly [label: number, value: number];

const ROOMS: Readonly<Record<LineName | "long" | "rank", Room>> = {
  name: [183, 210],
  long: [183, 426],
  level: [258, 48],
  rank: [0, 282],
  raised: [258, 48],
  bits: [222, 144],
  time: [222, 180],
  items: [258, 0],
  medals: [258, 48],
};

function clockOf(seconds: number): string {
  const minutes = Math.floor((seconds % HOUR) / MINUTE);
  return `${Math.floor(seconds / HOUR)} : ${minutes}`;
}

function Label({ of: name, text }: { of: LineName; text: string }) {
  const held = name === "name" ? "right" : "left";
  return (
    <div className={`player-label ${name} held-${held}`}>
      <FitText text={useText(text)} room={ROOMS[name][0]} size={LETTERS} held={held} />
    </div>
  );
}

function Value({ of: name, value }: { of: LineName | "rank"; value: string }) {
  const isLong = name === "name" && [...value].length > SHORT_NAME;
  const held = name === "name" || name === "rank" ? "left" : "right";
  return (
    <div className={`player-value ${name} held-${held} ${isLong ? "long" : ""}`}>
      <FitText text={value} room={ROOMS[isLong ? "long" : name][1]} size={LETTERS} held={held} />
    </div>
  );
}

export function Profile() {
  const profile = useQuery("player.profile");
  const level = profile?.level ?? 0;
  return (
    <div className="player-profile">
      <div className="player-portrait">
        <img className="player-picture" src="host:runtime/player-portrait" />
      </div>
      <Rule look="under-head" />
      <Rule look="beside-portrait" />
      <Rule look="over-items" />
      <Label of="name" text="pause_menu.player_name" />
      <Value of="name" value={profile?.name ?? ""} />
      <Label of="level" text="pause_menu.player_level" />
      <Value of="level" value={String(level)} />
      <Value of="rank" value={useRank(level)} />
      <Label of="raised" text="pause_menu.player_raised" />
      <Value of="raised" value={String(profile?.raised ?? "")} />
      <Label of="bits" text="pause_menu.player_bits" />
      <Value of="bits" value={String(profile?.bits ?? "")} />
      <Label of="time" text="pause_menu.player_time" />
      <Value of="time" value={clockOf(profile?.seconds ?? 0)} />
      <Label of="items" text="pause_menu.player_items" />
      <ToolSlots />
      <Label of="medals" text="pause_menu.player_medals" />
      <Value of="medals" value={String(profile?.medals ?? "")} />
    </div>
  );
}
