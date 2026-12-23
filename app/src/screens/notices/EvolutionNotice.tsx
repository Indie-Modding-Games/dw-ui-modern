import { useSetting } from "../../contract/game";
import { useText } from "../../contract/text";
import { Bar } from "../../parts/Bar";
import { Key } from "../../parts/Prompt";
import { stageOf } from "../../parts/stages";
import { SafeArea } from "../../parts/SafeArea";
import "../../styles/evolution-notice.css";
import "../../styles/stages.css";

function Cancel() {
  const fill = useSetting("evolution_notice.fill") ?? 0;
  return (
    <div className="evolution-cancel">
      <div className="evolution-cancel-line">
        <Key action="cancel" />
        <span>{useText("evolution_notice.cancel")}</span>
      </div>
      <Bar fill={Math.round(fill * 100)} />
    </div>
  );
}

function StageBadge({ level }: { level: number }) {
  return (
    <div className="evolution-stage">
      <div className={`stage-badge ${stageOf(level)}`}>
        <span>{useText(`pause_menu.chart_level.${level}`)}</span>
      </div>
    </div>
  );
}

/** While the partner evolves: how to stop it, and the stage it reaches. */
export function EvolutionNotice() {
  const level = Math.floor(useSetting("evolution_notice.stage") ?? 0);
  const life = useText("evolution_notice.life_short");
  return (
    <SafeArea>
      {stageOf(level) !== undefined && <StageBadge level={level} />}
      {useSetting("evolution_notice.life") === true && <div className="evolution-life">{life}</div>}
      {useSetting("evolution_notice.cancel") === true && <Cancel />}
    </SafeArea>
  );
}
