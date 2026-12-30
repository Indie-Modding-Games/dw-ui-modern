import { useSetting } from "../../contract/game";
import { usePlaces } from "../../contract/places";
import { useText } from "../../contract/text";
import { FitLabel } from "../../parts/FitLabel";
import { rowsOf } from "../../parts/ListWindow";
import { PromptedText } from "../../parts/PromptedText";
import { textWidth } from "../../parts/text-width";
import { type PerSkin, useSkin } from "../../skins/use-skin";
import "../../styles/gym.css";
import { GrowingBox } from "./GrowingBox";

const STATS = 6;
const PIXEL = 3;
const BAR_WIDTH = 120;
/** The bar counts in steps of the original's fifty pixels. */
const BAR_STEPS = 50;
/** Retro has room for the whole name. */
const LONG_NAMES: PerSkin<boolean> = { pixel: true, astra: false };
const OPENING = 1;
const OPEN = 2;

/** What a name and its value share, in dp. */
const LABEL_ROOM: PerSkin<number> = { pixel: 196, astra: 260 };
const VALUE_SIZE = 30;

interface StatProps {
  label: string;
  value: number;
  gain: number;
  most: number;
  raised: boolean;
}

function Stat({ label, value, gain, most, raised }: StatProps) {
  const name = useText(label);
  const room = useSkin(LABEL_ROOM) - textWidth(String(value), "body") * VALUE_SIZE;
  const steps = Math.min(BAR_STEPS, Math.max(0, Math.floor((value * BAR_STEPS) / most)));
  return (
    <div className="gym-stat">
      <div className="gym-label">
        <FitLabel text={name} room={room} />
      </div>
      <span className="gym-value">{value}</span>
      <div className="gym-bar">
        <div
          className={`gym-fill ${raised ? "raised" : ""}`}
          style={{ width: (steps * BAR_WIDTH) / BAR_STEPS }}
        />
      </div>
      {gain !== 0 && <div className="gym-plus" />}
      <span className="gym-gain">{gain === 0 ? "" : gain}</span>
    </div>
  );
}

function Skip() {
  const text = useText("common.skip_count", { skip: "{prompt:confirm}" });
  return (
    <div className="gym-skip">
      <PromptedText text={text} />
    </div>
  );
}

function Stats() {
  const labels = usePlaces("gym.stat.<n>.label");
  const values = usePlaces("gym.stat.<n>.value");
  const gains = usePlaces("gym.stat.<n>.gain");
  const most = usePlaces("gym.stat.<n>.max");
  const changed = usePlaces("gym.stat.<n>.changed");
  const stats = rowsOf(STATS);
  const counting = stats.some((at) => gains.number(at) > 0);
  const long = useSkin(LONG_NAMES);
  const quick = useSetting("fast_tallies") === true;
  return (
    <div className="gym-box">
      {counting && quick && <Skip />}
      <div className="gym-line" />
      {stats.map((at) => (
        <Stat
          key={at}
          label={long ? `gym.stat.${at}` : labels.text(at)}
          value={Math.floor(values.number(at))}
          gain={Math.floor(gains.number(at))}
          most={Math.max(1, Math.floor(most.number(at)))}
          raised={changed.number(at) === 1}
        />
      ))}
    </div>
  );
}

interface NoteProps {
  text: string;
  row: number;
  order: boolean;
}

function Note({ text, row, order }: NoteProps) {
  return (
    <span
      className={`gym-note ${order ? "of-order" : ""}`}
      style={{ top: Math.floor(row) * PIXEL }}
    >
      {useText(text)}
    </span>
  );
}

function Notes({ count }: { count: number }) {
  const texts = usePlaces("gym.notice.<n>.text");
  const rows = usePlaces("gym.notice.<n>.row");
  const orders = usePlaces("gym.notice.<n>.order");
  const move = useSetting("gym.notice.move") === 1;
  return (
    <div className={`gym-notes ${move ? "move" : ""}`}>
      {rowsOf(count).map((at) => (
        <Note
          key={at}
          text={texts.text(at)}
          row={rows.number(at)}
          order={orders.number(at) === 1}
        />
      ))}
    </div>
  );
}

/** What the training gives. */
export function GymStats() {
  const state = Math.floor(useSetting("gym.box.state") ?? 0);
  const box = {
    x: useSetting("gym.box.x") ?? 0,
    y: useSetting("gym.box.y") ?? 0,
    width: useSetting("gym.box.w") ?? 0,
    height: useSetting("gym.box.h") ?? 0,
  };
  const notes = Math.floor(useSetting("gym.notice.count") ?? 0);
  return (
    <>
      {state === OPENING && <GrowingBox {...box} look="stats" />}
      {state === OPEN && <Stats />}
      {state === OPEN && notes > 0 && <Notes count={notes} />}
    </>
  );
}
