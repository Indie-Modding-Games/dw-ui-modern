import arrows from "../../assets/boost_arrows.png";
import { usePlaces } from "../../contract/places";
import { useText } from "../../contract/text";
import { useControl } from "../../contract/game";
import { KeyFace } from "../../parts/KeyFace";
import { type Rect, Sprite } from "../../parts/Sprite";
import type { Rows } from "../../parts/use-rows";
import { TechPicker } from "./TechPicker";
import { type Technique, techniqueAt, type Techniques } from "./use-techniques";

const EQUIPPED = 3;
const FINISHER = 4;

const ARROWS = { src: arrows, width: 64, height: 32 };
const ARROW_SCALE = 0.5;
const UP: Rect = [0, 0, 28, 32];
const DOWN: Rect = [36, 0, 28, 32];

function BoostedNumber({ look, value, arrow }: { look: string; value: number; arrow?: Rect }) {
  return (
    <div className={`tech-number ${look} ${arrow ? "boosted" : ""}`}>
      <span>{value}</span>
      {arrow && (
        <div className="boost">
          <Sprite of={ARROWS} rect={arrow} scale={ARROW_SCALE} />
        </div>
      )}
    </div>
  );
}

function TechniqueLine({ technique, finisher }: { technique: Technique; finisher: boolean }) {
  const { name, power, mp, range, effect, boosted } = technique;
  const rangeText = useText(range > 0 ? `partner_menu.tech.range.${range}` : "");
  const effectText = useText(effect > 0 ? `partner_menu.tech.effect.${effect}` : "");
  return (
    <>
      <span className="tech-name">{useText(name)}</span>
      <BoostedNumber look="power" value={power} arrow={boosted ? UP : undefined} />
      {finisher ? (
        <div className="tech-number" />
      ) : (
        <BoostedNumber look="mp" value={mp} arrow={boosted ? DOWN : undefined} />
      )}
      <span className="tech-range">{rangeText}</span>
      <span>{effectText}</span>
    </>
  );
}

function TechniqueRow({ technique, finisher = false }: TechniqueRowProps) {
  return (
    <div className={`tech-row ${finisher ? "final-row" : ""}`}>
      {technique && <TechniqueLine technique={technique} finisher={finisher} />}
    </div>
  );
}

interface TechniqueRowProps {
  technique: Technique | null;
  finisher?: boolean;
}

function Columns() {
  return (
    <div className="tech-row columns">
      <span className="tech-name" />
      <span className="tech-number">{useText("partner_menu.tech.power")}</span>
      <span className="tech-number">{useText("partner_menu.tech.mp")}</span>
      <span className="tech-range">{useText("partner_menu.tech.range")}</span>
      <span>{useText("partner_menu.tech.effect")}</span>
    </div>
  );
}

function ChangeButton({ rows, onChange }: { rows: Rows; onChange: () => void }) {
  return (
    <button className="entry change" {...rows.row("tech-change")} onClick={onChange}>
      <span className="action-key">
        <KeyFace of={useControl("confirm")} />
      </span>
      <span>{useText("partner_menu.tech.change")}</span>
    </button>
  );
}

function CancelLine({ picking }: { picking: boolean }) {
  return (
    <div className={`cancel-line ${picking ? "picking" : ""}`}>
      <span className="action-key">
        <KeyFace of={useControl("cancel")} />
      </span>
      <span>{useText("common.cancel")}</span>
    </div>
  );
}

export function TechPage({ techniques, rows }: { techniques: Techniques; rows: Rows }) {
  const equipped = usePlaces("partner.technique.<n>.<id>");
  const { editing, message } = techniques;
  const finalHeading = useText("partner_menu.tech.final");
  return (
    <>
      <span className="card-title set">{useText("partner_menu.tech.set")}</span>
      <Columns />
      {Array.from({ length: EQUIPPED }, (_, row) => (
        <TechniqueRow key={row} technique={techniqueAt(equipped, row)} />
      ))}
      {!editing && (
        <>
          <span className="card-title final">{finalHeading}</span>
          <TechniqueRow technique={techniqueAt(equipped, FINISHER)} finisher />
          <ChangeButton rows={rows} onChange={techniques.start} />
        </>
      )}
      <CancelLine picking={editing} />
      {editing && <TechPicker techniques={techniques} />}
      <span className="tech-message">{useText(message)}</span>
    </>
  );
}
