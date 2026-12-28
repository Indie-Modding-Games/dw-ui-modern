import { useControl } from "../../../contract/game";
import { useText } from "../../../contract/text";
import { KeyFace } from "../../../parts/KeyFace";
import type { Rows } from "../../../parts/use-rows";
import { FinalTechnique, TechSet } from "./TechRows";
import { TechHelp } from "./TechHelp";
import { TechPicker } from "./TechPicker";
import type { Techniques } from "./use-techniques";
import "../../../styles/partner-tech.css";

interface TechListProps {
  techniques: Techniques;
  rows: Rows;
}

/** What the partner fights with, and the way to change it. */
export function TechList({ techniques, rows }: TechListProps) {
  return (
    <>
      <TechSet editing={false} />
      <FinalTechnique />
      <button className="entry tech-change" {...rows.row("tech-change")} onClick={techniques.start}>
        <div className="entry-cursor" />
        <span className="key">
          <KeyFace of={useControl("confirm")} />
        </span>
        <span>{useText("partner_menu.tech.change")}</span>
      </button>
      <div className="tech-cancel">
        <span className="key">
          <KeyFace of={useControl("cancel")} />
        </span>
        <span>{useText("common.cancel")}</span>
      </div>
      <TechMessage techniques={techniques} />
    </>
  );
}

function TechMessage({ techniques }: { techniques: Techniques }) {
  return <div className="tech-message">{useText(techniques.message)}</div>;
}

export function TechPage({ techniques, rows }: TechListProps) {
  return techniques.editing ? (
    <>
      <div className={`tech-editing ${techniques.helped ? "covered" : ""}`}>
        <div className="tech-rule upper" />
        <TechSet editing />
        <TechPicker techniques={techniques} />
        <TechMessage techniques={techniques} />
      </div>
      {techniques.helped && <TechHelp />}
    </>
  ) : (
    <>
      <div className="tech-rule upper" />
      <div className="tech-rule lower" />
      <TechList techniques={techniques} rows={rows} />
    </>
  );
}
