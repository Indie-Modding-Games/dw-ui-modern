import { PackIcon } from "./PackIcon";

const SHEET = "/texture/etcdat/sboy?palette=15";
const MEDAL = "240 176 15 24";
const SHADOW = "240 200 15 24";
const SHAPE = 15 / 24;

/** A medal on its ribbon, over it the shadow of one still to win. */
export function Ribbon({
  height,
  held,
  won = true,
}: {
  height: number;
  held: boolean;
  won?: boolean;
}) {
  return (
    <div className="ribbon" style={{ width: height * SHAPE, height }}>
      {won && <PackIcon icon={SHEET} rect={MEDAL} size={height} />}
      {!held && (
        <div className="ribbon-shadow">
          <PackIcon icon={SHEET} rect={SHADOW} size={height} />
        </div>
      )}
    </div>
  );
}
