import { useText } from "../../contract/text";
import { CardBack, DuelCard } from "../../parts/cards/DuelCard";
import { countTo, SIDE, useDuelPlaces, useWord, useNumber } from "./duel";
import { pressing } from "./press";
import { useCards } from "./duel-cards";
import { HAND_WIDTH, handId, point, RIVAL_MOST, rivalId } from "./motion/hand-fan";
import { table } from "./motion/table";

export function RivalHand() {
  const at = `${SIDE.rival}`;
  const count = useDuelPlaces("side.<n>.hand").number(at);
  const back = useDuelPlaces("side.<n>.back").text(at);
  return (
    <div className="table-part">
      {countTo(Math.min(RIVAL_MOST, count)).map((place) => (
        <div key={place} className="rival-back" ref={table.poses.ref(rivalId(place))}>
          <CardBack name={back} />
        </div>
      ))}
    </div>
  );
}

const SLOTS = [0, 1, 2, 3];
const RAISED = 3;

/** What a card of the hand gets when it is played: less, or that it can evolve. */
function HandMark({ slot }: { slot: number }) {
  const at = `${slot}`;
  const divisor = useDuelPlaces("hand.<n>.divisor").number(at);
  const places = useDuelPlaces("hand.<n>.use").text(at) === "place";
  const evolves = useDuelPlaces("hand.<n>.evolvable").number(at) === 1;
  const penalty = useText("card_duel.mark.penalty", { value: divisor });
  const evolvable = useText("card_duel.mark.evolvable");
  if (places && divisor > 1) return <div className="hand-mark bad">{penalty}</div>;
  return evolves ? <div className="hand-mark">{evolvable}</div> : null;
}

/** The player's hand; the card the cursor is on rises. */
export function Hand() {
  const cardAt = useCards("hand.<n>");
  const useful = useDuelPlaces("hand.<n>.useful");
  const charges = useDuelPlaces("hand.<n>.charge");
  const back = useDuelPlaces("side.<n>.back").text(`${SIDE.you}`);
  const onHand = useWord("spot") === "hand";
  const slotOn = useNumber("spot.slot");
  return (
    <div className="table-part">
      {SLOTS.map((slot) => {
        const card = cardAt(slot);
        if (!card) return null;
        const usable = useful.number(`${slot}`) === 1 || charges.number(`${slot}`) === 1;
        const focused = onHand && slotOn === slot;
        return (
          <DuelCard
            key={slot}
            card={card}
            width={HAND_WIDTH}
            left={0}
            top={0}
            layer={focused ? RAISED : undefined}
            moved={{ mover: table, id: handId(slot), back }}
            onPoint={(over) => point(over ? slot : null)}
            glow={focused ? "chosen" : usable ? "play" : "shadow"}
            look={`hand-card ${usable ? "" : "dim"}`}
            onChoose={pressing(`card:${slot}`)}
          >
            {focused && <HandMark slot={slot} />}
          </DuelCard>
        );
      })}
    </div>
  );
}
