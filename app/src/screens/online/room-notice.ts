import type { Answer } from "../../contract/names";
import type { Room } from "./room-screen";

type State = NonNullable<Answer<"online.state">>;

function hostNotice(room: Room): string {
  if (room.can_start) return "online.info.host_ready";
  if (room.members.length > 1) return "online.info.host_not_ready";
  return room.listed ? "online.info.host_public" : "online.info.host_waiting";
}

function guestNotice({ in_progress: started, ready }: Room): string {
  if (started) return ready ? "online.info.guest_joining" : "online.info.guest_in_progress";
  return ready ? "online.info.guest_ready" : "online.info.guest";
}

export interface RoomNotice {
  text: string;
  warning: boolean;
  /** Names told before the text. */
  names?: string;
}

const MOST_NAMES = 2;

/** The notice has two lines, so it tells two names at most. */
function fewNames(names: string): string {
  const all = names.split(", ");
  return all.length > MOST_NAMES ? `${all.slice(0, MOST_NAMES).join(", ")}...` : names;
}

/** What the player can do now in the room, or what went wrong. */
export function noticeOf(room: Room, state: State | undefined): RoomNotice {
  const problem = state?.notice_key ?? "";
  if (problem !== "") return { text: problem, warning: true };
  if (room.start_anyway) {
    return { text: "online.notice.species_gap", warning: true, names: fewNames(room.species) };
  }
  return { text: room.host ? hostNotice(room) : guestNotice(room), warning: false };
}
