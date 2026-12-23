import { send, useSetting } from "../../contract/game";
import { useText } from "../../contract/text";
import "../../styles/text-colors.css";
import { TalkBox } from "./TalkBox";

const WHITE = 1;

function Line({ text, name, color }: { text: string; name: string; color: number }) {
  return (
    <div className="story-row">
      {name !== "" && <span className="text-color-10">{`${name} `}</span>}
      <span className={`text-color-${color}`}>{useText(text)}</span>
    </div>
  );
}

/** What the player or the partner has won. */
export function AwardNotice() {
  const name = useSetting("award_notice.name") ?? "";
  const lines = (useSetting("award_notice.lines") ?? "").split(",").filter((key) => key !== "");
  const color = useSetting("award_notice.color") ?? WHITE;
  return (
    <TalkBox onAccept={() => send("award_notice_ok")}>
      {lines.map((key, at) => (
        <Line key={key} text={key} name={at === 0 ? name : ""} color={color} />
      ))}
    </TalkBox>
  );
}
