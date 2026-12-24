import type { Answer } from "../../contract/names";
import { useQuery } from "../../contract/query";
import { useText, useTexts } from "../../contract/text";
import { act } from "../../contract/game";
import { Key } from "../../parts/Prompt";
import { Middle, SafeArea } from "../../parts/SafeArea";
import { VitalIcon } from "../hud/NeedIcon";
import { OrderIcon } from "./OrderIcon";
import { pick, type StepProps } from "./Setup";

type Fighter = Answer<"versus.fighters">[number];

const SIDES = [0, 1];
const MARKS = 8;
const MOST_COMMANDS = 11;
const MOST_SECONDS = 99;
const GAUGE = { steps: 50, pixel: 3 };
const PLACE = { width: 42, icon: 3, cursor: -9, frame: 24, firstFrame: -9 };
const VITAL = 33;
const VITALS = { hp: "", mp: "arena-power" } as const;

function Gauge({ of, value, most }: { of: keyof typeof VITALS; value: number; most: number }) {
  const steps =
    most > 0 ? Math.floor((Math.max(0, Math.min(value, most)) * GAUGE.steps) / most) : 0;
  return (
    <div className={`arena-gauge ${VITALS[of]}`}>
      <div className="arena-vital">
        <VitalIcon of={of} side={VITAL} />
      </div>
      <div className="arena-track">
        <div className="arena-fill" style={{ width: steps * GAUGE.pixel }} />
      </div>
      <span className="arena-value">{value}</span>
    </div>
  );
}

function FinisherWord({ of: fighter, mine }: { of: Fighter; mine: boolean }) {
  const [word = "", push] = useTexts(["battle.finisher_word", "battle.finisher_push"]);
  const letters = [...word];
  const lit = fighter.finisher_ready ? MARKS : fighter.segments;
  return (
    <>
      <span className="arena-word">
        {letters.slice(0, Math.floor((letters.length * lit) / MARKS)).join("")}
      </span>
      {fighter.finisher_ready && (
        <div className="arena-push" onClick={() => act("versus.step", "finisher")}>
          {mine && <Key action="extra" />}
          <span className="arena-push-word">{push}</span>
        </div>
      )}
    </>
  );
}

const frameLook = (at: number, count: number) => (at === 0 || at === count - 1 ? "edge" : "");
const frameLeft = (at: number) =>
  at === 0 ? PLACE.firstFrame : PLACE.frame + PLACE.width * (at - 1);
const down = (place: number) => (place % 2 === 1 ? "down" : "");

interface StripProps {
  of: Fighter;
  mine: boolean;
  fighting: boolean;
  blink: boolean;
}

/** The orders, the first at the right, up and down in turn. */
function Strip({ of: fighter, mine, fighting, blink }: StripProps) {
  const icons = fighter.icons.slice(0, MOST_COMMANDS);
  const count = icons.length;
  const { hover } = fighter;
  const cursor = count - 1 - hover;
  return (
    <div className="arena-strip">
      {icons.map((_, at) => (
        <div
          key={at}
          className={`arena-frame ${frameLook(at, count)}`}
          style={{ left: frameLeft(at) }}
        />
      ))}
      {icons.map((icon, at) => {
        const place = count - 1 - at;
        if (icon === "") return null;
        return (
          <div
            key={at}
            className={`arena-command ${down(place)}`}
            style={{ left: PLACE.icon + PLACE.width * place }}
            onClick={() => mine && pick(at)}
          >
            <OrderIcon
              icon={icon}
              image={fighter.icon_images[at] ?? ""}
              blink={fighting && at === hover && blink}
            />
          </div>
        );
      })}
      {fighting && hover >= 1 && hover < count && (
        <div
          className={`arena-cursor ${down(cursor)}`}
          style={{ left: PLACE.cursor + PLACE.width * cursor }}
        />
      )}
    </div>
  );
}

function Side({ side, ...shown }: StripProps & { side: number }) {
  const { of: fighter, mine, fighting } = shown;
  const order = useText(fighter.command_key);
  return (
    <div className={`arena-side side-${side}`}>
      <Gauge of="hp" value={fighter.hp} most={fighter.max_hp} />
      <Gauge of="mp" value={fighter.mp} most={fighter.max_mp} />
      <FinisherWord of={fighter} mine={mine} />
      {fighting && <span className="arena-order">{order}</span>}
      <Strip {...shown} />
    </div>
  );
}

function Clock({ seconds }: { seconds: number }) {
  const shown = Math.max(0, Math.min(MOST_SECONDS, seconds));
  const tens = Math.floor(shown / 10);
  return (
    <div className="arena-clock">
      {tens > 0 && <span className="arena-digit tens">{tens}</span>}
      <span className="arena-digit ones">{shown % 10}</span>
    </div>
  );
}

/** A battle on its arena: each side with what it has left and its orders, and the clock between. */
export function MatchHud({ state }: StepProps) {
  const fighters = useQuery("versus.fighters");
  const [stalled, leave] = useTexts(["versus.match.stalled", "versus.match.leave"]);
  return (
    <SafeArea>
      {SIDES.map((side) => {
        const fighter = fighters?.[side];
        return (
          fighter && (
            <Side
              key={side}
              side={side}
              of={fighter}
              mine={state.side === side}
              fighting={state.arena === "fight"}
              blink={state.blink}
            />
          )
        );
      })}
      <Middle>
        <Clock seconds={state.clock} />
        {state.stalled && <span className="arena-warning">{stalled}</span>}
        {state.leave_asked && <span className="arena-warning">{leave}</span>}
      </Middle>
    </SafeArea>
  );
}
