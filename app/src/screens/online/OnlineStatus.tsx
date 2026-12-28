import { useState } from "react";
import { act, cue, useStep } from "../../contract/game";
import { useQuery } from "../../contract/query";
import { useText } from "../../contract/text";
import { OnlineBack } from "../../parts/OnlineBack";
import { Prompt, Prompts } from "../../parts/Prompt";
import { useTicks } from "../../parts/use-ticks";
import { OnlineButton } from "./OnlineButton";
import { type Room, useRoomOf } from "./room-screen";
import { Scrim } from "../../parts/Scrim";
import "../../styles/online.css";
import "../../styles/online-status.css";

const DOTS = [1, 2, 3];
const DOTS_RATE = 3;
const UNKNOWN_ERROR = "online.error.unknown";

type Button = "retry" | "back";

function Waiting({ room }: { room: Room }) {
  const lit = useTicks(DOTS_RATE, true) % (DOTS.length + 1);
  const title = useText(room.host ? "online.create" : "online.room_title.guest");
  const text = useText(room.host ? "online.status.hosting" : "online.status.joining");
  const hint = useText("online.status.wait_hint");
  return (
    <>
      <span className="online-title">{title}</span>
      <div className="dots">
        {DOTS.map((dot) => (
          <div key={dot} className={`dot ${dot <= lit ? "lit" : ""}`} />
        ))}
      </div>
      <p className="status-text">{text}</p>
      <p className="status-detail">{hint}</p>
    </>
  );
}

function Closed({ room }: { room: Room }) {
  const title = useText("online.error.title");
  const code = useText("online.error.code", { code: room.detail });
  return (
    <>
      <span className="online-title">{title}</span>
      <p className="status-text why">{useText(room.error_key)}</p>
      <p className="status-detail why">{room.error_key === UNKNOWN_ERROR ? code : ""}</p>
    </>
  );
}

/** Getting into a room, and why it could not be. */
export function OnlineStatus() {
  const room = useRoomOf("online_status");
  const closed = room?.phase === "closed";
  const canRetry = useQuery("online.state")?.can_retry === true && closed;
  const [picked, setPicked] = useState<Button | null>(null);
  const at = canRetry ? (picked ?? "retry") : "back";
  const backText = closed ? "online.back" : "online.cancel";

  const press = (button: Button) => {
    setPicked(button);
    if (button === "retry") act("online.retry");
    else act(closed ? "online.dismiss" : "online.leave");
  };
  useStep((step) => {
    if (step === "cancel") press("back");
    else if (step === "confirm") press(at);
    else if (canRetry && (step === "left" || step === "right")) {
      setPicked(step === "left" ? "retry" : "back");
      cue("move");
    }
  });

  if (!room) return null;
  return (
    <Scrim look="scrim online" back={<OnlineBack />}>
      <div className="online-panel room-status">
        {closed ? <Closed room={room} /> : <Waiting room={room} />}
        <div className="status-buttons">
          {canRetry && (
            <OnlineButton
              place="status"
              text="online.retry"
              at={at === "retry"}
              onPress={() => press("retry")}
            />
          )}
          <OnlineButton
            place="status"
            text={backText}
            at={at === "back"}
            onPress={() => press("back")}
          />
        </div>
        <Prompts>
          <Prompt action="confirm" text="online.accept" />
          <Prompt action="cancel" text={backText} />
        </Prompts>
      </div>
    </Scrim>
  );
}
