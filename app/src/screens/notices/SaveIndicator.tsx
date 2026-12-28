import { useHostState } from "@adoriona/orion-react";
import { useSetting } from "../../contract/game";
import { useText } from "../../contract/text";
import "../../styles/save-indicator.css";

const CORNER = 27;
const SAVING = "save.saving";
/** The texts the small figure runs beside. */
const RUNS_WITH: readonly string[] = [SAVING, "save.loading"];

/**
 * The strip in the corner while the game saves; the game fades it and lifts it over a window.
 * It is there unseen too: the game shows it only once it knows where `indicator` is.
 */
export function SaveIndicator() {
  const text = useSetting("save_indicator.text") ?? SAVING;
  const label = useText(text);
  const lift = (useSetting("save_indicator.lift") ?? 0) / (useHostState("host.look")?.unit ?? 1);
  const runs = useSetting("save_indicator.figure") === true && RUNS_WITH.includes(text);
  const opacity = useSetting("save_indicator.opacity") ?? 0;
  return (
    <div className="indicator save-indicator" style={{ opacity, bottom: CORNER + lift }}>
      {runs && <img className="save-figure" src="host:runtime/save-figure" />}
      <span>{label}</span>
    </div>
  );
}
