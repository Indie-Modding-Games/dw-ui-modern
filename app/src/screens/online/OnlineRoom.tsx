import { useState } from "react";
import { act, cue, useStep } from "../../contract/game";
import { useQuery } from "../../contract/query";
import { useText } from "../../contract/text";
import { Prompt } from "../../parts/Prompt";
import { ModeCard, ModeList } from "./GameModes";
import { Icon } from "./OnlineIcon";
import { OnlineButton } from "./OnlineButton";
import { RoomInfo } from "./RoomInfo";
import { RoomMembers } from "./RoomMembers";
import { noticeOf } from "./room-notice";
import { type Room, useRoomOf } from "./room-screen";
import { Stage, StageNotice } from "./Stage";
import "../../styles/online-room.css";

const NO_CODE = "----";
const NOT_ON = -1;
const COPY = 18;
const START = 20;
const READY = 22;

type Place = "mode" | "start" | "leave";

function CodeChip({ code }: { code: string }) {
  return (
    <div className="code-chip">
      <span>{useText("online.code_chip")}</span>
      <div className="chip-code">
        {[...code].map((letter, at) => (
          <span key={at} className="chip-letter">
            {letter}
          </span>
        ))}
      </div>
      <Icon name="copy" size={COPY} />
    </div>
  );
}

const canSwitchRoam = (room: Room) =>
  room.host &&
  room.mode === "campaign" &&
  room.coop_roam !== "" &&
  !room.in_progress &&
  room.phase !== "playing";

function startTextOf(room: Room): string {
  if (room.host) return room.start_key;
  return room.ready ? "online.unready" : "online.ready";
}

function RoomPrompts({ room }: { room: Room }) {
  return (
    <div className="stage-prompts of-room">
      <Prompt action="confirm" text="online.accept" />
      <Prompt action="cancel" text="online.leave" />
      {room.host && (
        <Prompt
          action="menu"
          text={room.open_to_join ? "online.close_to_join" : "online.open_to_join"}
        />
      )}
      {canSwitchRoam(room) && (
        <Prompt
          action="tab_next"
          text={room.coop_roam === "free" ? "online.roam_together" : "online.roam_free"}
        />
      )}
    </div>
  );
}

/** The room the player is in, as its host or as a guest. */
export function OnlineRoom() {
  const room = useRoomOf("online_room");
  const state = useQuery("online.state");
  const modes = useQuery("online.modes") ?? [];
  const [place, setPlace] = useState<Place | null>(null);
  const [row, setRow] = useState<number | null>(null);
  const selected = modes.findIndex((mode) => mode.selected);
  const modeAt = row ?? Math.max(0, selected);

  const at = place === "mode" || place === null ? (room?.host ? "mode" : "start") : place;

  const pickMode = (index: number) => {
    setPlace("mode");
    setRow(index);
    const mode = modes[index];
    if (mode?.available) act("online.set_mode", mode.id);
  };
  const leave = () => {
    setPlace("leave");
    act("online.leave");
  };
  const start = () => {
    setPlace("start");
    if (room?.host) act("online.start");
    else if (room?.can_ready) act("online.set_ready", !room.ready);
  };
  const go = (to: Place, toRow = modeAt) => {
    setPlace(to);
    setRow(toRow);
    if (to !== at || toRow !== modeAt) cue("move");
  };

  const steps: Readonly<Record<string, () => void>> = {
    menu: () => room?.host && act("online.set_open_to_join", !room.open_to_join),
    tab_next: () => {
      if (room && canSwitchRoam(room))
        act("online.set_coop_roam", room.coop_roam === "free" ? "together" : "free");
    },
    cancel: () => (at === "leave" ? leave() : go("leave")),
    confirm: () => {
      if (at === "mode") pickMode(modeAt);
      else if (at === "leave") leave();
      else start();
    },
    up: () => {
      if (at === "mode") go("mode", Math.max(0, modeAt - 1));
      else if (room?.host) go("mode", modes.length - 1);
    },
    down: () => {
      if (at !== "mode") return;
      if (modeAt < modes.length - 1) go("mode", modeAt + 1);
      else go("start");
    },
    left: () => at !== "mode" && go("start"),
    right: () => at !== "mode" && go("leave"),
  };
  useStep((step) => steps[step]?.());

  if (!room) return null;
  const code = room.code || NO_CODE;
  const startOff = room.host ? !room.can_start : !room.can_ready;
  return (
    <Stage title={room.host ? "online.room_title.host" : "online.room_title.guest"}>
      <RoomInfo room={room} code={code} />
      {room.host ? (
        <ModeList modes={modes} at={at === "mode" ? modeAt : NOT_ON} onPick={pickMode} />
      ) : (
        <ModeCard room={room} />
      )}
      <RoomMembers room={room} />
      <OnlineButton
        text={startTextOf(room)}
        place="start"
        at={at === "start"}
        off={startOff}
        icon={
          <Icon {...(room.host ? { name: "play", size: START } : { name: "check", size: READY })} />
        }
        onPress={start}
      />
      <CodeChip code={code} />
      <OnlineButton text="online.leave_room" place="leave" at={at === "leave"} onPress={leave} />
      <StageNotice of="room" {...noticeOf(room, state)} />
      <RoomPrompts room={room} />
    </Stage>
  );
}
