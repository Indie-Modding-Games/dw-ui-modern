import glow from "../../assets/market/glow.png";
import rays from "../../assets/market/rays.png";
import ring from "../../assets/market/ring.png";
import sparks from "../../assets/market/sparks.png";

/** The turning light behind an opened pack and the whole collection, in the colour of the best card. */
export function Lights({ light, look = "" }: { light: number; look?: string }) {
  return (
    <div className={`market-lights ${look}`}>
      <img className={`lights-glow light-${light}`} src={glow} />
      <img className={`lights-rays light-${light}`} src={rays} />
      <img className="lights-sparks" src={sparks} />
      {look === "shown" && <img className="lights-ring" src={ring} />}
    </div>
  );
}
