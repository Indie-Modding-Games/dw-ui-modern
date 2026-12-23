import { useText } from "../../contract/text";
import { Entry } from "../../parts/Entry";
import { useRows } from "../../parts/use-rows";

interface ResetQuestionProps {
  tab: string;
  onYes: () => void;
  onNo: () => void;
}

export function ResetQuestion({ tab, onYes, onNo }: ResetQuestionProps) {
  const rows = useRows("reset-no");
  const name = useText(`pause_menu.tab.${tab}`);
  return (
    <div className="reset-question">
      <span className="question">{useText("pause_menu.reset_question", { tab: name })}</span>
      <span className="note">{useText("pause_menu.reset_note")}</span>
      <div className="answers">
        <Entry
          id="reset-yes"
          text="pause_menu.reset_confirm"
          focus={rows.row("reset-yes")}
          onChoose={onYes}
        />
        <Entry id="reset-no" text="common.cancel" focus={rows.row("reset-no")} onChoose={onNo} />
      </div>
    </div>
  );
}
