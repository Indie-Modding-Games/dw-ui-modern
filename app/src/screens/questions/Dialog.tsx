import { act, useStep } from "../../contract/game";
import type { Answer } from "../../contract/names";
import { useQuery } from "../../contract/query";
import { useText } from "../../contract/text";
import { Entry } from "../../parts/Entry";
import { Prompt, Prompts } from "../../parts/Prompt";
import { useRows } from "../../parts/use-rows";
import { Scrim } from "../../parts/Scrim";
import "../../styles/questions.css";

type Question = Answer<"dialog.state">;

function Answers({ question, options, start_on_yes }: Question) {
  const first = options.find(({ yes }) => !question || yes === start_on_yes) ?? options[0];
  const rows = useRows(first?.id ?? "");
  return (
    <>
      {options.map(({ id, label_key }, at) => (
        <Entry
          key={id}
          id={id}
          text={label_key}
          focus={rows.row(id)}
          onChoose={() => act("dialog.answer", at)}
        />
      ))}
    </>
  );
}

/** A question of the game, or a notice to accept. */
export function Dialog() {
  const dialog = useQuery("dialog.state");
  const text = useText(dialog?.text_key ?? "");
  useStep((step) => {
    if (step === "cancel" || step === "menu") act("dialog.cancel");
  });
  if (!dialog) return null;
  return (
    <Scrim look={`scrim ${dialog.at_title ? "asked-at-title" : ""}`}>
      <div className="panel listed asks" data-focus-wrap="vertical">
        <span className="dialog-text">{text}</span>
        {dialog.file !== "" && <span className="dialog-file">{dialog.file}</span>}
        <div className="dialog-answers">
          <Answers key={dialog.text_key} {...dialog} />
        </div>
        <Prompts>
          <Prompt action="confirm" text="common.accept" />
        </Prompts>
      </div>
    </Scrim>
  );
}
