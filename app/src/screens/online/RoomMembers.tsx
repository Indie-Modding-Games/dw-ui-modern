import { useText } from "../../contract/text";
import { FitText } from "../../parts/FitText";
import { type PerSkin, useSkin } from "../../skins/use-skin";
import { NAMES } from "./letters";
import { Icon } from "./OnlineIcon";
import type { Room } from "./room-screen";

const SEATS = 4;
const CROWN = 30;
const FACE = 46;
const CHECK = 27;

type Member = Room["members"][number];

function markOf(member: Member | undefined): string {
  if (member?.host) return "online.host_mark";
  return member?.arriving ? "online.arriving_mark" : "";
}

const NAME_ROOM: PerSkin<number> = { pixel: 246, astra: 196 };

function Seat({ member }: { member: Member | undefined }) {
  const waiting = useText("online.waiting_player");
  const ready = useText("online.ready_mark");
  const mark = useText(markOf(member));
  const room = useSkin(NAME_ROOM);
  const letters = useSkin(NAMES);
  const look = member
    ? [member.local && "own", member.arriving && !member.host && "arriving"]
    : ["empty"];
  return (
    <div className={`seat ${look.filter(Boolean).join(" ")}`}>
      <div className="seat-face">
        <Icon name="player" size={FACE} />
      </div>
      <div className="seat-name">
        {member ? <FitText text={member.name} room={room} {...letters} /> : waiting}
      </div>
      <span className="seat-mark">{mark}</span>
      {member?.host && (
        <div className="seat-crown">
          <Icon name="crown" size={CROWN} />
        </div>
      )}
      {member?.ready && !member.host && (
        <div className="seat-ready">
          <Icon name="check" size={CHECK} />
          <span>{ready}</span>
        </div>
      )}
    </div>
  );
}

/** Who is in the room, and the places left. */
export function RoomMembers({ room }: { room: Room }) {
  const { members, capacity } = room;
  const title = useText("online.players_title", { players: members.length, capacity });
  const seats = Array.from({ length: Math.min(SEATS, capacity) }, (_, seat) => members[seat]);
  return (
    <div className="online-box members-box">
      <span className="box-title">{title}</span>
      {seats.map((member, seat) => (
        <Seat key={seat} member={member} />
      ))}
    </div>
  );
}
