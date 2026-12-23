import { useText } from "../../contract/text";
import { PromptedText } from "../../parts/PromptedText";
import "../../styles/pause-box.css";

/** The game stands still. */
export function PauseBox() {
  const resume = `{prompt:pause} ${useText("pause_menu.continue")}`;
  const options = useText("pause_menu.settings_hint", { key: "{prompt:settings}" });
  return (
    <>
      <div className="pause-box">{useText("main.utils2_pause.0000")}</div>
      <div className="pause-hint">
        <div className="pause-hint-line">
          <PromptedText text={resume} />
          <span className="pause-hint-gap" />
          <PromptedText text={options} />
        </div>
      </div>
    </>
  );
}
