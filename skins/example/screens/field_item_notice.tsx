import { useEffect } from "react";
import { cue, send, usePrompt, useSetting, useStep } from "dw-ui/contract/game";
import { useText } from "dw-ui/contract/text";
import "./field_item_notice.css";

/** What the player picked up from the ground: the same settings and answers as the base's, drawn otherwise. */
export default function FieldItemNotice() {
  const item = useText(useSetting("field_item_notice.item") ?? "");
  const text = useText(useSetting("field_item_notice.text") ?? "");
  const sounds = useSetting("field_item_notice.answer") === "sound";
  const closing = useSetting("field_item_notice.phase") === "closing";
  const key = usePrompt("confirm");
  useStep((step) => {
    if (step !== "confirm" || closing) return;
    if (sounds) cue("confirm");
    send("field_item_notice_ok");
  });
  useEffect(() => {
    if (closing) send("field_item_notice_closed");
  }, [closing]);
  if (closing) return null;
  return (
    <div className="example-found">
      {item !== "" && <div className="example-found-item">{item}</div>}
      <div>{text}</div>
      <div className="example-found-key">{key}</div>
    </div>
  );
}
