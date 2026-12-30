import { memo } from "react";
import glow from "../../assets/notebook/glow.png";

/** Where the motes start, in percent of the page, and which go without on a slow computer. */
const MOTES = Array.from({ length: 12 }, (_, at) => ({
  left: `${(at * 37 + 11) % 100}%`,
  top: `${(at * 53 + 20) % 90}%`,
  extra: at % 2 === 1,
}));

/** The lamp's light, which is never quite steady, and the dust in it. */
export const Dust = memo(function Dust({ lean }: { lean: boolean }) {
  return (
    <div className="notebook-air">
      <img className="notebook-glow" src={glow} />
      {MOTES.map(({ left, top, extra }, at) =>
        lean && extra ? null : (
          <div key={at} className={`notebook-mote beat-${at % 6}`} style={{ left, top }} />
        ),
      )}
    </div>
  );
});
