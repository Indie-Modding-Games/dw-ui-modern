import { usePrompt, useSetting } from "../../contract/game";
import { useText } from "../../contract/text";
import { Entry } from "../../parts/Entry";
import { sizeFor } from "../../parts/text-lines";
import { useRows } from "../../parts/use-rows";
import { useActionNames } from "./action-names";

/** The two lines of the message, its letters and the width that the answers leave it. */
const MESSAGE = { height: 48, size: 18, line: 4 / 3 };
const ANSWERS = 330;

/** What the page asks: every control back, or the exchange of one that something else has. */
export type Asked = "all" | "swap" | "";

export interface ControlsState {
  asked: Asked;
  /** The action that waits for its new control, or "". */
  capture: string;
  side: string;
  /** The control just pressed that something else has, or "". */
  taken: string;
  takenBy: string;
}

function keyOf({ asked, capture, side, taken, takenBy }: ControlsState): string {
  if (asked === "all") return "controls.ask_all";
  if (capture !== "") return side === "gamepad" ? "controls.press_button" : "controls.press_key";
  if (taken === "") return "controls.intro";
  if (takenBy === "") return "controls.kept";
  return asked === "swap" ? "controls.taken" : "controls.stuck";
}

function useMessage(state: ControlsState): string {
  const [action] = useActionNames([state.capture]);
  const holders = useActionNames(state.takenBy.split(" ").filter(Boolean));
  return useText(keyOf(state), {
    action,
    actions: holders.join(", "),
    cancel: useText("prompt.key.escape"),
    control: usePrompt(state.taken === "" ? "" : `control:${state.taken}`),
    seconds: Math.floor(useSetting("controls.capture_seconds") ?? 0),
  });
}

interface AnswersProps {
  asked: Asked;
  onAnswer: (yes: boolean) => void;
}

/** Giving every control back starts on leaving them; the exchange starts on making it. */
function Answers({ asked, onAnswer }: AnswersProps) {
  const rows = useRows(asked === "all" ? "controls-no" : "controls-yes");
  return (
    <div className="controls-answers" data-focus-wrap="horizontal">
      <Entry
        id="controls-yes"
        text={asked === "all" ? "touch_layout.reset" : "controls.swap"}
        look="controls-button"
        focus={rows.row("controls-yes")}
        onChoose={() => onAnswer(true)}
      />
      <Entry
        id="controls-no"
        text="controls.leave"
        look="controls-button"
        focus={rows.row("controls-no")}
        onChoose={() => onAnswer(false)}
      />
    </div>
  );
}

interface ControlsNoticeProps {
  state: ControlsState;
  /** The width inside the notice, in dp. */
  width: number;
  onAnswer: (yes: boolean) => void;
}

/** What to press, or what a control already does; it keeps its height, so nothing moves. */
export function ControlsNotice({ state, width, onAnswer }: ControlsNoticeProps) {
  const message = useMessage(state);
  const { asked, capture, taken } = state;
  const room = width - (asked === "" ? 0 : ANSWERS);
  const size = sizeFor(message, { ...MESSAGE, width: room });
  return (
    <div className={`controls-notice ${capture !== "" || taken !== "" ? "telling" : ""}`}>
      <div className="controls-message" style={{ width: room, fontSize: size }}>
        {message}
      </div>
      {asked !== "" && <Answers key={asked} asked={asked} onAnswer={onAnswer} />}
    </div>
  );
}
