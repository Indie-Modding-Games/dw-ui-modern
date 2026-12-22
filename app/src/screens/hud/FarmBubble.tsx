import type { Answer, GameEvent } from "../../contract/names";
import { useQuery } from "../../contract/query";
import { PackIcon } from "../../parts/Sprite";
import { useBeat, useHang } from "./over-field";

const ON: readonly GameEvent[] = ["field.farm"];
const BALLOON = { width: 58, height: 58 };
const BOB_MS = 900;

function Balloon({ farm }: { farm: Answer<"field.farm_bubble"> }) {
  const up = useBeat(BOB_MS);
  return (
    <div className="over-field" style={useHang(farm.x, farm.y, BALLOON)}>
      <div className={`farm-balloon ${up ? "up" : ""}`}>
        <PackIcon icon={farm.icon} rect={farm.icon_rect} size={32} />
      </div>
    </div>
  );
}

/** Over the farmer while a harvest waits. */
export function FarmBubble() {
  const farm = useQuery("field.farm_bubble", ON);
  return farm ? <Balloon farm={farm} /> : null;
}
