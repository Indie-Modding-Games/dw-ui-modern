import crown from "../../assets/online/crown.png";
import { useText } from "../../contract/text";
import type { Room } from "./room-screen";

const SEATS = 4;

type Member = Room["members"][number];

function markOf(member: Member | undefined): string {
  if (member?.host) return "online.host_mark";
  return member?.arriving ? "online.arriving_mark" : "";
}

function Seat({ member }: { member: Member | undefined }) {
  const waiting = useText("online.waiting_player");
  const ready = useText("online.ready_mark");
  const mark = useText(markOf(member));
  const look = member
    ? [member.local && "own", member.arriving && !member.host && "arriving"]
    : ["empty"];
  return (
    <div className={`seat ${look.filter(Boolean).join(" ")}`}>
      <div className="seat-face" />
      <span className="seat-name">{member ? member.name : waiting}</span>
      <span className="seat-mark">{mark}</span>
      {member?.host && <img className="seat-crown" src={crown} />}
      {member?.ready && !member.host && <span className="seat-ready">{ready}</span>}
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
