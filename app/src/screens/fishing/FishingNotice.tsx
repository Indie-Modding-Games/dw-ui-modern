import { useRef } from "react";
import { cue, send, useSetting, useStep } from "../../contract/game";
import { useText } from "../../contract/text";
import { Entry } from "../../parts/Entry";
import { Prompt, Prompts } from "../../parts/Prompt";
import { useRows } from "../../parts/use-rows";
import { Scrim } from "../../parts/Scrim";
import "../../styles/fishing.css";

/** The confirm that landed the fish is not the one that closes its notice. */
const CONFIRM_AFTER = 500;
const METRE = 100;

function useLength(size: number): string {
  const metres = useText("fishing.length_m", { m: Math.floor(size / METRE), cm: size % METRE });
  const short = useText("fishing.length_cm", { cm: size });
  if (size <= 0) return "";
  return size >= METRE ? metres : short;
}

/** What was caught, or what went wrong. */
export function FishingNotice() {
  const opened = useRef(Date.now());
  const rows = useRows("ok");
  const item = useText(useSetting("fishing_notice.item") ?? "");
  const length = useLength(Math.floor(useSetting("fishing_notice.size") ?? 0));
  const text = useText(useSetting("fishing_notice.text") ?? "", { item, length });
  const close = () => {
    if (Date.now() - opened.current < CONFIRM_AFTER) return;
    cue("confirm");
    send("fishing_notice_ok");
  };
  useStep((step) => {
    if (step !== "cancel") return;
    opened.current = 0;
    close();
  });
  return (
    <Scrim>
      <div className="panel catch">
        <span className="caught">{text}</span>
        <Entry id="ok" text="common.accept" focus={rows.row("ok")} onChoose={close} />
        <Prompts>
          <Prompt action="confirm" text="common.accept" />
        </Prompts>
      </div>
    </Scrim>
  );
}
