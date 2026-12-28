import type { Answer } from "../../contract/names";
import { useText } from "../../contract/text";
import type { Cursor } from "../../parts/use-cursor";
import { ArrowLines } from "../../parts/ValueArrow";
import { FitText } from "../../parts/FitText";
import { type PerSkin, useSkin } from "../../skins/use-skin";
import { NAMES, SMALL } from "./letters";
import { Icon, type IconName } from "./OnlineIcon";

export const SHOWN_ROOMS = 5;
const COLUMNS = ["room", "mode", "players", "ping"] as const;
const PING_BARS = [1, 2, 3, 4];

/** The icon of a room to play together, its side and the room of a name. */
const LISTED: PerSkin<{ icon: IconName; side: number; name: number }> = {
  pixel: { icon: "egg", side: 34, name: 380 },
  astra: { icon: "partner", side: 42, name: 284 },
};

const MODE_ROOM = 128;

type List = NonNullable<Answer<"online.list">>;
type RoomRow = List["rooms"][number];

function Ping({ level }: { level: number }) {
  return (
    <div className={`room-ping level-${level}`}>
      {PING_BARS.map((bar) => (
        <div key={bar} className={`ping-bar step-${bar} ${bar <= level ? "on" : ""}`} />
      ))}
    </div>
  );
}

interface RoomEntryProps {
  room: RoomRow;
  at: boolean;
  onPress: () => void;
}

function RoomEntry({ room, at, onPress }: RoomEntryProps) {
  const mode = useText(room.in_progress ? "online.mode_in_progress" : room.mode_key);
  const players = useText("online.players", { players: room.players, capacity: room.capacity });
  const look = `${at ? "at" : ""} ${room.joinable ? "" : "full"}`;
  const { icon, side, name } = useSkin(LISTED);
  return (
    <div className={`room-entry ${look}`} onClick={onPress}>
      <span className="entry-cursor" />
      <Icon name={room.mode === "versus" ? "swords" : icon} size={side} />
      <div className="room-column col-room">
        <FitText text={room.name} room={name} {...useSkin(NAMES)} />
      </div>
      <div className="room-column col-mode">
        <FitText text={mode} room={MODE_ROOM} {...SMALL} />
      </div>
      <span className="room-column col-players">{players}</span>
      <Ping level={room.ping_level} />
    </div>
  );
}

/** Why the list has no rooms: what to say and what to do about it. */
function messageOf(list: List, filter: string): [text: string, hint: string] | null {
  if (list.state === "loading") return ["online.list.loading", ""];
  if (list.state === "unavailable") return [list.error_key, "online.list.unavailable_hint"];
  if (list.total === 0) return ["online.list.empty", "online.list.empty_hint"];
  if (list.rooms.length === 0 && filter !== "") return ["online.list.no_match", ""];
  return null;
}

function ListMessage({ text, hint }: { text: string; hint: string }) {
  const why = useText(hint);
  return (
    <div className="list-message">
      <p className="list-message-text">{useText(text)}</p>
      <p className="list-message-hint">{why}</p>
    </div>
  );
}

function ListScroll({ cursor, total }: { cursor: Cursor; total: number }) {
  const percent = (rows: number) => `${(rows / Math.max(total, SHOWN_ROOMS)) * 100}%`;
  const turn = (by: number) => () => {
    if (total > 0) cursor.pick(Math.max(0, Math.min(total - 1, cursor.at + by * SHOWN_ROOMS)));
  };
  const ended = { up: cursor.top === 0, down: cursor.top + SHOWN_ROOMS >= total };
  return (
    <div className="list-scroll">
      <ScrollArrow to="up" ended={ended.up} onPress={turn(-1)} />
      <div className="scroll-track">
        <div
          className="scroll-thumb"
          style={{ top: percent(cursor.top), height: percent(SHOWN_ROOMS) }}
        />
      </div>
      <ScrollArrow to="down" ended={ended.down} onPress={turn(1)} />
    </div>
  );
}

interface ScrollArrowProps {
  to: "up" | "down";
  ended: boolean;
  onPress: () => void;
}

function ScrollArrow({ to, ended, onPress }: ScrollArrowProps) {
  return (
    <div className={`scroll-arrow ${to} ${ended ? "ended" : ""}`} onClick={onPress}>
      <ArrowLines to="left" />
    </div>
  );
}

function ColumnName({ name }: { name: (typeof COLUMNS)[number] }) {
  return <span className={`room-column col-${name}`}>{useText(`online.column.${name}`)}</span>;
}

interface RoomListProps {
  list: List;
  filter: string;
  cursor: Cursor;
  here: boolean;
  onPress: (at: number) => void;
}

/** The public rooms, a few at a time. */
export function RoomList({ list, filter, cursor, here, onPress }: RoomListProps) {
  const message = messageOf(list, filter);
  const { rooms } = list;
  return (
    <div className="online-box list-box">
      <div className="list-head">
        {COLUMNS.map((name) => (
          <ColumnName key={name} name={name} />
        ))}
      </div>
      {rooms.slice(cursor.top, cursor.top + SHOWN_ROOMS).map((room, row) => {
        const at = cursor.top + row;
        return (
          <RoomEntry
            key={room.id}
            room={room}
            at={here && at === cursor.at}
            onPress={() => onPress(at)}
          />
        );
      })}
      {message && <ListMessage text={message[0]} hint={message[1]} />}
      <ListScroll cursor={cursor} total={rooms.length} />
    </div>
  );
}
