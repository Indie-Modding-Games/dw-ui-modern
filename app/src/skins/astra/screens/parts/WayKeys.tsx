import { useControl } from "../../../../contract/game";
import { FlatKey } from "../../../../parts/FlatKey";
import { useSameControl } from "../../../../parts/Prompt";
import "./way-keys.css";

const ARROW = /^@(left|right|up|down)$/;

/** The key of a direction, as an arrow: its word is long in most languages. */
function WayKey({ action }: { action: string }) {
  const way = ARROW.exec(useControl(action).symbol)?.[1];
  if (!way) return <FlatKey action={action} />;
  return (
    <span className="key astra-way-key">
      <div className={`astra-way-arrow ${way}`} />
    </span>
  );
}

/** The keys of two opposite ways, or the stick that has both. */
export function WayKeys({ back, action }: { back: string; action: string }) {
  const isStick = useSameControl(back, action);
  return (
    <>
      <WayKey action={back} />
      {!isStick && <WayKey action={action} />}
    </>
  );
}
