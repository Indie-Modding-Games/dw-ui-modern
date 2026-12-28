import type { ReactNode } from "react";
import { useQuery } from "../../contract/query";
import { useText } from "../../contract/text";
import { FitText } from "../../parts/FitText";
import { OnlineBack } from "../../parts/OnlineBack";
import type { Letters } from "../../parts/FitLabel";
import { type PerSkin, useSkin } from "../../skins/use-skin";
import { Icon, type IconName } from "./OnlineIcon";
import { TITLE } from "./letters";
import { Scrim } from "../../parts/Scrim";
import "../../styles/online.css";

interface Head {
  letters: Letters;
  room: number;
  device: IconName;
  size: number;
}
const HEAD: PerSkin<Head> = {
  pixel: { letters: { face: "body", size: 36 }, room: 414, device: "device", size: 84 },
  astra: { letters: TITLE, room: 426, device: "partner", size: 64 },
};

/** The place of the rooms and of a room: a title and its boxes over the whole window. */
export function Stage({ title, children }: { title: string; children: ReactNode }) {
  const sample = useQuery("online.state")?.sample === true;
  const badge = useText("online.sample_badge");
  const { letters, room, device, size } = useSkin(HEAD);
  return (
    <Scrim look="scrim online" back={<OnlineBack />}>
      <div className="online-stage">
        <div className="stage-title">
          <FitText text={useText(title)} room={room} {...letters} />
        </div>
        <div className="stage-title-edge" />
        <div className="stage-device">
          <Icon name={device} size={size} />
        </div>
        {sample && <span className="sample-badge">{badge}</span>}
        {children}
      </div>
    </Scrim>
  );
}

const MARK = "i";

interface StageNoticeProps {
  text: string;
  warning: boolean;
  of: "rooms" | "room";
  names?: string;
}

export function StageNotice({ text, warning, of: screen, names = "" }: StageNoticeProps) {
  const told = useText(text);
  return (
    <div className={`online-toast stage-notice of-${screen} ${warning ? "warning" : ""}`}>
      <div className="notice-ring">{screen === "room" && <span>{MARK}</span>}</div>
      <p>{names === "" ? told : `${names} - ${told}`}</p>
    </div>
  );
}
