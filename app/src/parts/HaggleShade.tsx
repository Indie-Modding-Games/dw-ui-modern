import { useSpill } from "../contract/safe-area";
import "../styles/haggle-shade.css";

/** The dark over the shop while a price is agreed. */
export function HaggleShade() {
  return <div className="haggle-shade" style={{ ...useSpill() }} />;
}
