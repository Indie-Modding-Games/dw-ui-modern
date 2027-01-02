import { memo } from "react";
import { useText } from "../../../../../../contract/text";
import { Bar, percentOf } from "../../../../../../parts/Bar";
import { FitText } from "../../../../../../parts/FitText";
import type { StageBlock } from "./layout";

/** The name of a stage, and how many of its forms the player knows. */
export const StageHead = memo(function StageHead({ of, here }: { of: StageBlock; here: boolean }) {
  const { id, name, forms, left, width } = of;
  const known = forms.filter(({ raised }) => raised).length;
  return (
    <div className={`astra-map-head ${here ? "here" : ""}`} style={{ left, width }}>
      <FitText text={useText(name)} room={Math.max(width, 84)} size={19} />
      <div className="astra-map-count">
        <span className="astra-map-known">{String(known)}</span>
        <span>{`/ ${forms.length}`}</span>
      </div>
      <Bar fill={percentOf(known, 0, forms.length)} look={`astra-map-bar ${id}`} />
    </div>
  );
});
