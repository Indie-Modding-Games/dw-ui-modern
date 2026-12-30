import { useSetting } from "../../contract/game";
import { useInsets } from "../../contract/safe-area";
import type { Answer, Row } from "../../contract/names";
import { useQuery } from "../../contract/query";
import { percentOf } from "../../parts/Bar";
import { type PerSkin, useSkin } from "../../skins/use-skin";

type Status = Answer<"partner.status">;

/** Astra's bars stand up. */
const FILLED: PerSkin<"width" | "height"> = { pixel: "width", astra: "height" };
const CROWDED = 60;

interface GaugeProps {
  look: string;
  /** In percent. */
  fill: number;
}

function Gauge({ look, fill }: GaugeProps) {
  const side = useSkin(FILLED);
  const share = Math.round(fill);
  return (
    <div className={`gauge ${look} ${fill > CROWDED ? "over" : ""}`}>
      <div className="gauge-tube">
        {share > 0 && <div className="gauge-fill" style={{ [side]: `${share}%` }} />}
      </div>
      <div className="gauge-icon" />
      <div className="gauge-icon mood" />
      <span className="gauge-share">{`${share}%`}</span>
    </div>
  );
}

const needLook = ({ id, active }: Row<"partner.gauges">) => `of-${id} ${active ? "active" : ""}`;

function meterLook({ id, mood }: Status["meters"][number], area: string | null): string {
  const felt = id === "happiness" && area ? `in-${area}` : "";
  return `of-${id} ${mood} ${felt}`;
}

/** Far enough to leave the window, in dp, before what a cut-out takes at its right. */
const SLID_OUT = 495;

/** How the partner is, at the corner of the field; it slides out while the field stops. */
export function FieldStatus({ shown }: { shown: boolean }) {
  const status = useQuery("partner.status");
  const gauges = useQuery("partner.gauges") ?? [];
  const needs = useSetting("need_meters") !== false;
  const { right } = useInsets();
  const at = shown ? 0 : SLID_OUT + right;
  return (
    <div className="field-status" style={{ transform: `translate(${at}px, 0)` }}>
      {needs && gauges.map((of) => <Gauge key={of.id} look={needLook(of)} fill={of.fill} />)}
      {status?.meters.map((of) => (
        <Gauge
          key={of.id}
          look={`meter ${meterLook(of, status.area)}`}
          fill={percentOf(of.value, of.min, of.max)}
        />
      ))}
    </div>
  );
}
