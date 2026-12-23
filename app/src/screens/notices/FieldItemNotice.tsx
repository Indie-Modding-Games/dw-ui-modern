import { useEffect } from "react";
import { cue, send, useSetting } from "../../contract/game";
import { useText } from "../../contract/text";
import { TalkBox } from "./TalkBox";

function accept(sounds: boolean): void {
  if (sounds) cue("confirm");
  send("field_item_notice_ok");
}

/** What the player picked up from the ground. */
export function FieldItemNotice() {
  const item = useText(useSetting("field_item_notice.item") ?? "");
  const text = useText(useSetting("field_item_notice.text") ?? "");
  const sounds = useSetting("field_item_notice.answer") === "sound";
  const closing = useSetting("field_item_notice.phase") === "closing";
  useEffect(() => {
    if (closing) send("field_item_notice_closed");
  }, [closing]);
  if (closing) return null;
  return (
    <TalkBox look="item" onAccept={() => accept(sounds)}>
      {item !== "" && <div className="story-row found">{item}</div>}
      <div className="story-row">{text}</div>
    </TalkBox>
  );
}
