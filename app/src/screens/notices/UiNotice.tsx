import { useSetting } from "../../contract/game";
import { useText } from "../../contract/text";
import { SafeArea } from "../../parts/SafeArea";
import "../../styles/notice-bar.css";

/** An interface that could not start, and why. */
export function UiNotice() {
  const problem = useSetting("ui_addon.problem") ?? "";
  const title = useText("ui_notice.addon_failed");
  const details = useText("common.details_logged");
  return (
    <SafeArea>
      <div className="notice-bar problem">
        <span className="notice-title">{title}</span>
        <span className="notice-reason">{problem}</span>
        <span className="notice-details">{problem === "" ? "" : details}</span>
      </div>
    </SafeArea>
  );
}
