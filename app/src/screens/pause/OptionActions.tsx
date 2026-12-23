import { useHostState } from "@adoriona/orion-react";
import { send } from "../../contract/game";
import type { SendName } from "../../contract/names";
import { useText } from "../../contract/text";
import { Entry } from "../../parts/Entry";
import { Prompt } from "../../parts/Prompt";
import { ArrowKey } from "../../parts/ValueArrow";
import type { Rows } from "../../parts/use-rows";

export interface QuickAction {
  id: string;
  text: string;
  help: string;
  name: SendName;
}

const QUIT: QuickAction = {
  id: "options-quit",
  text: "pause_menu.quit",
  help: "pause_menu.help.quit",
  name: "quit",
};
export const GAME_ACTIONS: readonly QuickAction[] = [
  {
    id: "options-save",
    text: "pause_menu.quick_save",
    help: "pause_menu.help.quick_save",
    name: "quick_save",
  },
  {
    id: "options-to-title",
    text: "pause_menu.to_title",
    help: "pause_menu.help.to_title",
    name: "to_title",
  },
  QUIT,
];
export const TITLE_ACTIONS: readonly QuickAction[] = [
  { ...QUIT, help: "pause_menu.help.quit_title" },
];
export const FOOT = ["options-reset", "options-back"] as const;
export const FOOT_HELP: Record<string, string> = {
  "options-reset": "pause_menu.help.options_reset",
  "options-back": "pause_menu.help.options_back",
};

interface HeadProps {
  actions: readonly QuickAction[];
  asking: boolean;
  rows: Rows;
}

export function OptionsHead({ actions, asking, rows }: HeadProps) {
  return (
    <div className="options-head ruled">
      <span className="title tight">{useText("pause_menu.title.options")}</span>
      <div className={`quick ${asking ? "gone" : ""}`}>
        {actions.map(({ id, text, name }) => (
          <Entry
            key={id}
            id={id}
            text={text}
            look="quick-action"
            focus={rows.row(id)}
            onChoose={() => send(name)}
          />
        ))}
      </div>
    </div>
  );
}

function ChangeHint() {
  const text = useText("pause_menu.hint.change");
  const gamepad = useHostState("host.device") === "gamepad";
  if (gamepad) return <Prompt back="move_left" action="move_right" text="pause_menu.hint.change" />;
  return (
    <div className="prompt">
      <ArrowKey to="left" />
      <ArrowKey to="right" />
      <span>{text}</span>
    </div>
  );
}

function Hints() {
  return (
    <div className="hints">
      <Prompt back="tab_previous" action="tab_next" text="pause_menu.hint.tabs" />
      <ChangeHint />
      <Prompt action="confirm" text="common.accept" />
      <Prompt action="cancel" text="common.back" />
    </div>
  );
}

interface FootProps {
  rows: Rows;
  onReset: () => void;
  onBack: () => void;
}

export function OptionsFoot({ rows, onReset, onBack }: FootProps) {
  return (
    <div className="option-foot">
      <Entry
        id="options-reset"
        text="pause_menu.options_reset"
        look="foot-action warn"
        focus={rows.row("options-reset")}
        onChoose={onReset}
      />
      <Entry
        id="options-back"
        text="common.back"
        look="foot-action"
        focus={rows.row("options-back")}
        onChoose={onBack}
      />
      <Hints />
    </div>
  );
}
