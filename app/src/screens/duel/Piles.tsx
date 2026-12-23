import type { ReactNode } from "react";
import { PILE_CARD } from "../../parts/cards/card-sheet";
import { CardBack, DuelCard } from "../../parts/cards/DuelCard";
import {
  countTo,
  press,
  pressing,
  SIDE,
  useDuelPlaces,
  useNumber,
  useWord,
  type Who,
} from "./duel";
import { useCards } from "./duel-cards";
import { Piece, Word } from "./TableParts";

const MOST_LAYERS = 10;
const CARDS_PER_LAYER = 3;
/** How far each layer of a pile goes from the one under it. */
const SHIFT = { you: { x: -1, y: -3.4 }, rival: { x: -0.6, y: -2 } };
const CARD_WIDTH = { you: 88, rival: 74.7 };

interface PileProps {
  who: Who;
  pile: "deck" | "discard";
  count: number;
  onChoose: () => void;
  /** The card on top, at its place. */
  top: (left: number, top: number) => ReactNode;
}

function Pile({ who, pile, count, onChoose, top }: PileProps) {
  const layers = Math.max(0, Math.min(MOST_LAYERS, Math.ceil((count - 1) / CARDS_PER_LAYER)));
  const { x, y } = SHIFT[who];
  return (
    <>
      <div className={`table-pile ${pile} ${who}`} onClick={onChoose}>
        {countTo(layers).map((layer) => (
          <div key={layer} className="pile-layer" style={{ left: layer * x, top: layer * y }}>
            <Piece rect={PILE_CARD} look="pile-card" />
          </div>
        ))}
        {count > 0 && top(layers * x, layers * y)}
      </div>
      <div className={`table-tag ${pile}-tag ${who}`}>
        <Word text={`card_duel.pile.${pile}`} />
        <span className="tag-count">{count}</span>
      </div>
    </>
  );
}

const NO_ACTION = () => {};

export function DeckPile({ who }: { who: Who }) {
  const at = `${SIDE[who]}`;
  const count = useDuelPlaces("side.<n>.deck").number(at);
  const back = useDuelPlaces("side.<n>.back").text(at);
  const offered = useNumber("can_draw_support") === 1 && who === "you";
  const chosen = useWord("spot") === "deck";
  const glow = chosen ? "chosen" : "play";
  return (
    <Pile
      who={who}
      pile="deck"
      count={count}
      onChoose={who === "you" ? pressing("deck") : NO_ACTION}
      top={(left, top) => (
        <div className="pile-layer" style={{ left, top }}>
          {offered && <div className={`duel-glow ${glow}`} />}
          <CardBack name={back} />
        </div>
      )}
    />
  );
}

export function DiscardPile({ who }: { who: Who }) {
  const side = SIDE[who];
  const count = useDuelPlaces("side.<n>.discard").number(`${side}`);
  const card = useCards("side.<n>.discard_top")(side);
  return (
    <Pile
      who={who}
      pile="discard"
      count={count}
      onChoose={pressing(`look:discard:${side}`)}
      top={(left, top) =>
        card && <DuelCard card={card} left={left} top={top} width={CARD_WIDTH[who]} />
      }
    />
  );
}

interface FannedCard {
  left: number;
  top: number;
  turn: number;
}

/** Where the last cards that gave points lie, one over the other. */
const FAN: Readonly<Record<Who, readonly FannedCard[]>> = {
  you: [
    { left: 0, top: 5, turn: -5 },
    { left: 22.7, top: 0, turn: 0 },
    { left: 45.3, top: 5, turn: 5 },
  ],
  rival: [
    { left: 0, top: 0, turn: 3 },
    { left: 24, top: 5, turn: 6 },
    { left: 48, top: 10, turn: 9 },
  ],
};
const FAN_WIDTH = { you: 88, rival: 78.7 };

/** The cards that gave a side its points. */
export function PointsPile({ who }: { who: Who }) {
  const side = SIDE[who];
  const count = useDuelPlaces("side.<n>.points_card.count").number(`${side}`);
  const points = useDuelPlaces("side.<n>.points").number(`${side}`);
  const cardAt = useCards("side.<n>.points_card.<n>");
  const first = Math.max(0, count - FAN[who].length);
  if (count === 0) return null;
  return (
    <>
      <div className={`table-points ${who}`} onClick={() => press(`look:points:${side}`)}>
        {FAN[who].map((place, at) => {
          const card = cardAt(`${side}.${first + at}`);
          return (
            card && <DuelCard key={first + at} card={card} width={FAN_WIDTH[who]} {...place} />
          );
        })}
      </div>
      <div className={`table-tag points-tag ${who}`}>
        <Word text="card_duel.points_word" />
        <span className="tag-count">{points}</span>
      </div>
    </>
  );
}
