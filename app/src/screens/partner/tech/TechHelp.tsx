import { useText } from "../../../contract/text";
import { Specialty } from "../../../parts/Glyph";
import { Key } from "../../../parts/Prompt";

const LABELS = "main.tech_view_labels.";

/** What each look of a cell means: its class, the specialty it shows and its text. */
const LEGEND = [
  { look: "current", special: 2, text: "0004" },
  { look: "mastered", special: 0, text: "0005" },
  { look: "unmastered", text: "0006" },
  { look: "unusable", special: 3, text: "0007" },
  { look: "unknown", text: "0007" },
  { look: "selected", special: 6, text: "0008" },
] as const;

type Meaning = (typeof LEGEND)[number];

function Cell({ of: meaning }: { of: Meaning }) {
  return (
    <div className={`tech-help-cell ${meaning.look}`}>
      {"special" in meaning && <Specialty special={meaning.special} second={false} />}
      {meaning.look === "selected" && <div className="tech-help-ring" />}
    </div>
  );
}

function Legend({ of: meaning }: { of: Meaning }) {
  return (
    <div className="tech-legend">
      <Cell of={meaning} />
      <span>{useText(LABELS + meaning.text)}</span>
    </div>
  );
}

/** How to read the grid of techniques and choose from it. */
export function TechHelp() {
  return (
    <div className="tech-help">
      <div className="tech-heading help">{useText(`${LABELS}0003`)}</div>
      <div className="tech-help-line choose">
        <div className="tech-help-mark" />
        <span>{useText("partner_menu.tech.help_select_before")}</span>
        <Cell of={LEGEND[1]} />
        <span>{useText("partner_menu.tech.help_select_after")}</span>
      </div>
      <div className="tech-help-line leave">
        <div className="tech-help-mark" />
        <span>{useText("partner_menu.tech.help_cancel_before")}</span>
        <Key action="confirm" />
        <span>{useText("partner_menu.tech.help_cancel_after")}</span>
        <Cell of={LEGEND[0]} />
      </div>
      <div className="tech-rule help" />
      <div className="tech-legends">
        {LEGEND.map((meaning) => (
          <Legend key={meaning.look} of={meaning} />
        ))}
      </div>
    </div>
  );
}
