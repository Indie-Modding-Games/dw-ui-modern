import { send, useSetting, useStep } from "../../contract/game";
import { useText } from "../../contract/text";
import { Entry } from "../../parts/Entry";
import { Prompt, Prompts } from "../../parts/Prompt";
import { useRows } from "../../parts/use-rows";
import { Scrim } from "../../parts/Scrim";
import "../../styles/sleep.css";

function clock(seconds: number): string {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

/** Asleep in company: the night ends when the others sleep too. */
function Waiting() {
  const seconds = useSetting("sleep_menu.wait_seconds") ?? -1;
  const left = useText("online.coop.sleep_left", { time: clock(Math.max(0, seconds)) });
  const wait = useText("online.coop.sleep_wait");
  useStep((step) => {
    if (step === "cancel" || step === "menu") send("sleep_wake");
  });
  return (
    <>
      <span className="sleep-wait">{seconds >= 0 ? left : wait}</span>
      <Prompts>
        <Prompt action="menu" text="online.coop.sleep_wake" />
      </Prompts>
    </>
  );
}

function Choices() {
  const rows = useRows("sleep");
  return (
    <>
      <Entry
        id="sleep"
        text="save.sleep"
        focus={rows.row("sleep")}
        onChoose={() => send("sleep_only")}
      />
      <Entry
        id="save-and-sleep"
        text="save.sleep_and_save"
        focus={rows.row("save-and-sleep")}
        onChoose={() => send("sleep_and_save")}
      />
      <Prompts>
        <Prompt action="confirm" text="common.accept" />
      </Prompts>
    </>
  );
}

/** Whether to save before the night. */
export function SleepMenu() {
  const waiting = useSetting("sleep_menu.waiting") === true;
  return (
    <Scrim>
      <div className="panel listed sleep-panel" data-focus-wrap="vertical">
        {waiting ? <Waiting /> : <Choices />}
      </div>
    </Scrim>
  );
}
