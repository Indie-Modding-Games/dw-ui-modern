import { useText } from "../../contract/text";
import "../../styles/bug-report.css";

/** The word that a report of a problem was kept. */
export function BugReport() {
  return <span className="bug-report">{useText("dev.report_saved")}</span>;
}
