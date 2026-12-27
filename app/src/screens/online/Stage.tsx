import type { ReactNode } from "react";
import { useQuery } from "../../contract/query";
import { useText } from "../../contract/text";
import { Scrim } from "../../parts/Scrim";
import "../../styles/online.css";

/** The place of the rooms and of a room: a title and its boxes over the whole window. */
export function Stage({ title, children }: { title: string; children: ReactNode }) {
  const sample = useQuery("online.state")?.sample === true;
  const badge = useText("online.sample_badge");
  return (
    <Scrim look="scrim online">
      <div className="online-stage">
        <span className="stage-title">{useText(title)}</span>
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
