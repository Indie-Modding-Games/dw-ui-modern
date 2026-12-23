import { useText } from "../../contract/text";
import { PromptedText } from "../../parts/PromptedText";
import "../../styles/pause-box.css";

/** The game stands still. */
export function PauseBox() {
  const hint = useText("pause_menu.settings_hint", { key: "{prompt:settings}" });
  return (
    <>
      <div className="pause-box">{useText("main.utils2_pause.0000")}</div>
      <div className="pause-hint">
        <div className="pause-hint-line">
          <PromptedText text={hint} />
        </div>
      </div>
    </>
  );
}
