import { useEffect } from "react";
import { closeScreen, openScreen } from "../../contract/game";
import type { Answer } from "../../contract/names";
import { useQueryOrNull } from "../../contract/query";

type RoomScreen = "online_rooms" | "online_status" | "online_room";
export type Room = NonNullable<Answer<"online.room">>;

const ON_THE_WAY: readonly string[] = ["connecting", "closed"];

function screenOf(room: Room | null): RoomScreen {
  if (!room) return "online_rooms";
  return ON_THE_WAY.includes(room.phase) ? "online_status" : "online_room";
}

/** The player's room, for the screen `here`; when it belongs to another screen, that one opens. */
export function useRoomOf(here: RoomScreen): Room | null {
  const room = useQueryOrNull("online.room");
  const screen = room === undefined ? here : screenOf(room);
  useEffect(() => {
    if (screen === here) return;
    closeScreen(here);
    openScreen(screen);
  }, [screen, here]);
  return screen === here ? (room ?? null) : null;
}
