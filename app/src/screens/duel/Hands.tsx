import { useText } from "../../contract/text";
import { CardBack, DuelCard } from "../../parts/cards/DuelCard";
import { countTo, pressing, SIDE, useDuelPlaces, useWord, useNumber } from "./duel";
import { useCards } from "./duel-cards";

/** The backs of the rival's hand, spread from the middle one; dp and degrees. */
const RIVAL = {
  most: 4,
  left: 597.3,
  span: 184,
  step: 96,
  top: -74.7,
  rise: -6,
  turn: 180,
  fan: -6,
  /** Which place a single card takes, from the first. */
  alone: 1,
};

export function RivalHand() {
  const at = `${SIDE.rival}`;
  const count = useDuelPlaces("side.<n>.hand").number(at);
  const back = useDuelPlaces("side.<n>.back").text(at);
  const step = Math.min(RIVAL.step, RIVAL.span / Math.max(1, count - 1));
  const middle = count === 1 ? RIVAL.alone : (count - 1) / 2;
  return (
    <div className="table-part">
      {countTo(Math.min(RIVAL.most, count)).map((place) => {
        const off = place - middle;
        return (
          <div
            key={place}
            className="rival-back"
            style={{
              left: RIVAL.left + off * step,
              top: RIVAL.top + Math.abs(off) * RIVAL.rise,
              transform: `rotate(${RIVAL.turn + off * RIVAL.fan}deg)`,
            }}
          >
            <CardBack name={back} />
          </div>
        );
      })}
    </div>
  );
}

const HAND = [
  { left: 393.3, top: 653, turn: -6.3 },
  { left: 512, top: 644.3, turn: -2.1 },
  { left: 630.7, top: 644.3, turn: 2.1 },
  { left: 749.3, top: 653, turn: 6.3 },
];
const HAND_WIDTH = 137.3;
const RAISED = { top: 598, layer: 3 };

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
  const onHand = useWord("spot") === "hand";
  const slotOn = useNumber("spot.slot");
  return (
    <div className="table-part">
      {HAND.map((place, slot) => {
        const card = cardAt(slot);
        if (!card) return null;
        const usable = useful.number(`${slot}`) === 1 || charges.number(`${slot}`) === 1;
        const focused = onHand && slotOn === slot;
        return (
          <DuelCard
            key={slot}
            card={card}
            width={HAND_WIDTH}
            left={place.left}
            top={place.top}
            turn={focused ? 0 : place.turn}
            rise={focused ? place.top - RAISED.top : 0}
            layer={focused ? RAISED.layer : undefined}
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
