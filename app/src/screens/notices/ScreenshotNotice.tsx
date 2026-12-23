import { useSetting } from "../../contract/game";
import { useText } from "../../contract/text";
import { SafeArea } from "../../parts/SafeArea";
import "../../styles/computer-notices.css";

export function ScreenshotNotice() {
  const file = useSetting("screenshot.file") ?? "";
  return (
    <SafeArea>
      <div className="computer-notice screenshot">
        <span className="computer-notice-title">
          {useText(file === "" ? "screenshot.failed" : "screenshot.saved")}
        </span>
        <span className="computer-notice-file">{file}</span>
      </div>
    </SafeArea>
  );
}
