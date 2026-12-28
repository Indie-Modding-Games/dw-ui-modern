import { act } from "../../contract/game";
import type { Answer } from "../../contract/names";
import { useQuery } from "../../contract/query";
import { useText, useTexts } from "../../contract/text";
import { DropText } from "../../parts/DropText";
import { OrderFrame } from "../../parts/orders/OrderFrame";
import { OrderIcon } from "../../parts/orders/OrderIcon";
import { buttonLeft, isDown, placeOf } from "../../parts/orders/strip";
import { Key } from "../../parts/Prompt";
import { Middle, SafeArea } from "../../parts/SafeArea";
import { Clock } from "../battle/Clock";
import { Vital } from "../battle/FighterCard";
import { FinisherWord } from "../battle/Finisher";
import { pick, type StepProps } from "./Setup";

type Fighter = Answer<"versus.fighters">[number];

const SIDES = [0, 1];
const MARKS = 8;
const MOST_COMMANDS = 11;

function ArenaFinisher({ of: fighter, mine }: { of: Fighter; mine: boolean }) {
  const [word = "", push] = useTexts(["battle.finisher_word", "battle.finisher_push"]);
  const letters = [...word];
  const lit = Math.floor(
    (letters.length * (fighter.finisher_ready ? MARKS : fighter.segments)) / MARKS,
  );
  return (
    <>
      <FinisherWord letters={letters} lit={lit} />
      {fighter.finisher_ready && (
        <div className="finisher-ready" onClick={() => act("versus.step", "finisher")}>
          <span className="finisher-push">{push}</span>
          {mine && <Key action="extra" />}
        </div>
      )}
    </>
  );
}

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
  if (count === 0) return null;
  return (
    <div className="arena-strip">
      <OrderFrame count={count} />
      {icons.map((icon, at) => {
        if (icon === "") return null;
        const place = placeOf(at, count);
        const picked = fighting && at === fighter.hover;
        return (
          <div
            key={at}
            className={`order-tile ${isDown(place) ? "down" : ""}`}
            style={{ left: buttonLeft(place) }}
            onClick={() => mine && pick(at)}
          >
            <div className="order-face">
              <OrderIcon
                icon={icon}
                image={fighter.icon_images[at] ?? ""}
                blink={picked && blink}
              />
            </div>
            {picked && at > 0 && <div className="order-cursor shown" />}
          </div>
        );
      })}
    </div>
  );
}

function Side({ side, ...shown }: StripProps & { side: number }) {
  const { of: fighter, mine, fighting } = shown;
  const order = useText(fighter.command_key);
  return (
    <div className={`arena-side side-${side}`}>
      <div className="arena-vitals">
        <Vital of="hp" value={fighter.hp} most={fighter.max_hp} />
        <Vital of="mp" value={fighter.mp} most={fighter.max_mp} />
      </div>
      <ArenaFinisher of={fighter} mine={mine} />
      {fighting && order !== "" && <DropText text={order} drop={3} look="arena-order" />}
      <Strip {...shown} />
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
        <Clock seconds={Math.max(0, state.clock)} />
        {state.stalled && <span className="arena-warning">{stalled}</span>}
        {state.leave_asked && <span className="arena-warning">{leave}</span>}
      </Middle>
    </SafeArea>
  );
}
