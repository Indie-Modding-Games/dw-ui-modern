import { useSetting } from "../../contract/game";
import { useText } from "../../contract/text";
import { PackIcon } from "../../parts/PackIcon";
import "../../styles/lives-box.css";

const PICTURE = "/texture/etchi/life";
const FULL = "0 0 24 24";
const EMPTY = "24 0 24 24";
const LIFE = 60;
const MOST = 5;

/** Where the box starts to grow from, around its anchor, and where it ends, in dp and percent. */
const START = { width: 48, height: 36 };
const END = { anchorX: 50, anchorY: 29.1667, left: -285, width: 570, height: 132 };
const between = (from: number, to: number, grow: number) => from + (to - from) * grow;

function usePlace() {
  const x = useSetting("lives_box.anchor_x") ?? 50;
  const y = useSetting("lives_box.anchor_y") ?? 50;
  const grow = useSetting("lives_box.grow") ?? 1;
  const anchor = {
    left: `${between(x, END.anchorX, grow)}%`,
    top: `${between(y, END.anchorY, grow)}%`,
  };
  const box = {
    left: between(-START.width / 2, END.left, grow),
    top: between(-START.height / 2, 0, grow),
    width: between(START.width, END.width, grow),
    height: between(START.height, END.height, grow),
  };
  return { anchor, box };
}

function Lives() {
  const lives = useSetting("lives_box.lives") ?? 0;
  const slots = Math.min(MOST, useSetting("lives_box.slots") ?? 0);
  const lostStillFull = useSetting("lives_box.lost_full") === true;
  const isFull = (at: number) => at < lives || (at === lives && lostStillFull);
  return (
    <div className="lives-left">
      <div className="lives-name">{useText("hud.lives_box.label")}</div>
      {Array.from({ length: slots }, (_, at) => (
        <div key={at} className="life-slot">
          <div className={`life ${isFull(at) ? "" : "empty"}`}>
            <PackIcon icon={PICTURE} rect={isFull(at) ? FULL : EMPTY} size={LIFE} />
          </div>
        </div>
      ))}
    </div>
  );
}

/** The lives left after a lost battle. It grows from the partner, and only its edge shows meanwhile. */
export function LivesBox() {
  const { anchor, box } = usePlace();
  const outline = useSetting("lives_box.outline") === true;
  const fade = useSetting("screen_fade") ?? 0;
  return (
    <div className="lives-anchor" style={anchor}>
      <div
        className={`lives-box ${outline ? "outline" : ""}`}
        style={{ ...box, opacity: 1 - Math.min(Math.max(fade, 0), 1) }}
      >
        {!outline && <Lives />}
      </div>
    </div>
  );
}
