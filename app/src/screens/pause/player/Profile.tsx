import { useQuery } from "../../../contract/query";
import { useText } from "../../../contract/text";
import { FitText } from "../../../parts/FitText";
import type { Face } from "../../../parts/text-width";
import { type PerSkin, useSkin } from "../../../skins/use-skin";
import { MedalShelf } from "./MedalShelf";
import { Rule } from "./Rules";
import { ToolSlots } from "./ToolSlots";
import { PLAYER_LOOK } from "./tabs";

const MINUTE = 60;
const HOUR = 60 * MINUTE;
/** A longer name takes a wider box. */
const SHORT_NAME = 6;

type LineName = "name" | "level" | "raised" | "bits" | "time" | "items" | "medals";
type Room = readonly [label: number, value: number];

interface Letters {
  face: Face;
  size: number;
  rooms: Readonly<Record<LineName | "long" | "rank", Room>>;
}

const LETTERS: PerSkin<Letters> = {
  pixel: {
    face: "body",
    size: 30,
    rooms: {
      name: [183, 210],
      long: [183, 426],
      level: [258, 48],
      rank: [0, 282],
      raised: [258, 48],
      bits: [222, 144],
      time: [222, 180],
      items: [258, 0],
      medals: [258, 48],
    },
  },
  astra: {
    face: "small",
    size: 26,
    rooms: {
      name: [128, 244],
      long: [128, 408],
      level: [128, 110],
      rank: [0, 278],
      raised: [128, 110],
      bits: [128, 110],
      time: [128, 110],
      items: [84, 0],
      medals: [322, 44],
    },
  },
};

function clockOf(seconds: number): string {
  const minutes = Math.floor((seconds % HOUR) / MINUTE);
  return `${Math.floor(seconds / HOUR)} : ${minutes}`;
}

function Label({ of: name, text }: { of: LineName; text: string }) {
  const { face, size, rooms } = useSkin(LETTERS);
  const held = useSkin(PLAYER_LOOK).shelf || name === "name" ? "right" : "left";
  return (
    <div className={`player-label ${name} held-${held}`}>
      <FitText text={useText(text)} room={rooms[name][0]} size={size} face={face} held={held} />
    </div>
  );
}

function Value({ of: name, value }: { of: LineName | "rank"; value: string }) {
  const { face, size, rooms } = useSkin(LETTERS);
  const isLong = name === "name" && [...value].length > SHORT_NAME;
  const held = name === "name" || name === "rank" ? "left" : "right";
  return (
    <div className={`player-value ${name} held-${held} ${isLong ? "long" : ""}`}>
      <FitText
        text={value}
        room={rooms[isLong ? "long" : name][1]}
        size={size}
        face={face}
        held={held}
      />
    </div>
  );
}

/** The title of a level, for the ones that have one. */
function useRank(level: number): string {
  const key = `main.game_menu_level_titles.${String(level).padStart(4, "0")}`;
  const title = useText(key);
  return title === key ? "" : title;
}

export function Profile() {
  const profile = useQuery("player.profile");
  const { shelf } = useSkin(PLAYER_LOOK);
  const level = profile?.level ?? 0;
  const medals = String(profile?.medals ?? "");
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
      {shelf && <MedalShelf />}
      <Label of="medals" text="pause_menu.player_medals" />
      <Value of="medals" value={medals} />
    </div>
  );
}
