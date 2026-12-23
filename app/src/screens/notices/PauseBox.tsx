import { useHostState } from "@adoriona/orion-react";
import { useText } from "../../contract/text";
import { PromptedText } from "../../parts/PromptedText";
import "../../styles/pause-box.css";

function OptionsHint() {
  const text = useText("pause_menu.settings_hint", { key: "{prompt:settings}" });
  return (
    <>
      <span className="pause-hint-gap" />
      <PromptedText text={text} />
    </>
  );
}

/** The game stands still. The options open from here, but for a battle, a script or a scene. */
export function PauseBox() {
  const resume = `{prompt:pause} ${useText("pause_menu.continue")}`;
  const options = useHostState("screen.pause_box")?.args.options !== false;
  return (
    <>
      <div className="pause-box">{useText("main.utils2_pause.0000")}</div>
      <div className="pause-hint">
        <div className="pause-hint-line">
          <PromptedText text={resume} />
          {options && <OptionsHint />}
        </div>
      </div>
    </>
  );
}
