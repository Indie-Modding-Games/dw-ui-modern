import { useText } from "../../../../contract/text";
import { type RowFocus, useRows } from "../../../../parts/use-rows";

interface ResetBoxProps {
  /** The key of the name of what goes back. */
  name: string;
  onYes: () => void;
  onNo: () => void;
}

export function ResetBox({ name, onYes, onNo }: ResetBoxProps) {
  const rows = useRows("reset-no");
  const tab = useText(name);
  return (
    <div className="astra-settings-window astra-reset">
      <span className="astra-reset-question">{useText("pause_menu.reset_question", { tab })}</span>
      <span className="astra-reset-note">{useText("pause_menu.reset_note")}</span>
      <div className="astra-reset-answers">
        <Answer text="pause_menu.reset_confirm" focus={rows.row("reset-yes")} onChoose={onYes} />
        <Answer text="common.cancel" focus={rows.row("reset-no")} onChoose={onNo} />
      </div>
    </div>
  );
}

interface AnswerProps {
  text: string;
  focus: RowFocus;
  onChoose: () => void;
}

function Answer({ text, focus, onChoose }: AnswerProps) {
  return (
    <button className="astra-reset-answer" {...focus} onClick={onChoose}>
      {useText(text)}
    </button>
  );
}
