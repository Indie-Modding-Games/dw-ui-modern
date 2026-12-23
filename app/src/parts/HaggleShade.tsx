import { useSpill } from "../contract/safe-area";
import { Shade } from "./Shade";
import "../styles/haggle-shade.css";

const DARK = 0.82;
const CLEAR = 0.25;

/** The dark over the shop while a price is agreed. */
export function HaggleShade() {
  return <Shade look="haggle-shade" from={DARK} to={CLEAR} place={useSpill()} />;
}
