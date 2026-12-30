import type { ReactNode } from "react";
import { PILE_CARD } from "../../parts/cards/card-sheet";
import { CardBack, DuelCard } from "../../parts/cards/DuelCard";
import { useText } from "../../contract/text";
import { FitText } from "../../parts/FitText";
import { textWidth } from "../../parts/text-width";
import { countTo, SIDE, useDuelPlaces, useNumber, useWord, type Who } from "./duel";
import { press, pressing } from "./press";
import { useCards } from "./duel-cards";
import { Counted } from "../../parts/motion/Counted";
import { useHeld } from "../../parts/motion/held";
import { LAYER_SHIFT, layersOf, POINTS_FAN } from "./motion/places";
import { discardOf, type ShownPile, table } from "./motion/table";
import { Piece, Word } from "./TableParts";

const CARD_WIDTH = { you: 88, rival: 74.7 };

interface PileProps {
  who: Who;
  pile: "deck" | "discard";
  count: number;
  onChoose: () => void;
  /** The card on top, at its place. */
  top: (left: number, top: number) => ReactNode;
}

/** Beside the rival's deck stands the discard pile: a longer name than this would cover its own count. */
const NAME = { room: 46, size: 13 };

function PileName({ pile }: { pile: PileProps["pile"] }) {
  const name = useText(`card_duel.pile.${pile}`);
  const room = pile === "deck" ? NAME.room : Infinity;
  const width = Math.min(room, textWidth(name, "small") * NAME.size);
  return (
    <div style={{ width }}>
      <FitText text={name} room={room} size={NAME.size} face="small" />
    </div>
  );
}

function Pile({ who, pile, count, onChoose, top }: PileProps) {
  const layers = layersOf(count);
  const { x, y } = LAYER_SHIFT[who];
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
        <PileName pile={pile} />
        <span className="tag-count">
          <Counted mover={table} name={`${who}-${pile}-count`} value={count} />
        </span>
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
  const now = useDuelPlaces("side.<n>.discard").number(`${side}`);
  const top = useCards("side.<n>.discard_top")(side);
  const { count, face: card } = useHeld<ShownPile>(table.held, discardOf(who)) ?? {
    count: now,
    face: top,
  };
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

const FAN_WIDTH = { you: 88, rival: 78.7 };

/** The cards that gave a side its points. */
export function PointsPile({ who }: { who: Who }) {
  const side = SIDE[who];
  const count = useDuelPlaces("side.<n>.points_card.count").number(`${side}`);
  const points = useDuelPlaces("side.<n>.points").number(`${side}`);
  const cardAt = useCards("side.<n>.points_card.<n>");
  const back = useDuelPlaces("side.<n>.back").text(`${side}`);
  const shown = Math.min(POINTS_FAN[who].length, count);
  if (count === 0) return null;
  return (
    <>
      <div
        className={`table-points ${who}`}
        ref={table.poses.ref(`${who}-points-pile`)}
        onClick={() => press(`look:points:${side}`)}
      >
        {POINTS_FAN[who].slice(0, shown).map((place, at) => {
          // The game counts them from the newest, which lies on top.
          const card = cardAt(`${side}.${shown - 1 - at}`);
          const moved = { mover: table, id: `${who}-points-${at}`, back };
          return (
            card && (
              <DuelCard key={at} card={card} width={FAN_WIDTH[who]} {...place} moved={moved} />
            )
          );
        })}
      </div>
      <div className={`table-tag points-tag ${who}`}>
        <Word text="card_duel.points_word" />
        <span className="tag-count">
          <Counted mover={table} name={`${who}-points`} value={points} />
        </span>
      </div>
    </>
  );
}
