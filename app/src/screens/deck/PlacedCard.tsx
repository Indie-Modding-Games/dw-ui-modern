import { memo } from "react";
import { DuelCard } from "../../parts/cards/DuelCard";
import { FitText } from "../../parts/FitText";
import { useDrawn } from "../../parts/motion/drawn";
import type { DeckCard } from "./deck-cards";
import { builder, drawn } from "./motion/builder";
import { SMALL } from "../market/letters";

/** How tall a card is, in widths. */
export const CARD_SHAPE = 1.36;
/** Of a card's letters, in widths of it. */
const LETTERS = 10;
/** The cards seen behind one, for two copies and for more. */
const SHEETS = { pair: 2, more: 3 };

export interface PillText {
  text: string;
  /** Whether it is lit. */
  lit: boolean;
  room: number;
}

interface PlacedCardProps {
  card: DeckCard;
  /** What moves it. */
  moves: string;
  left: number;
  top: number;
  width: number;
  /** How many copies its pile shows. */
  pile?: number;
  focused?: boolean;
  pill?: PillText;
  /** Whether its words are under it, not on its foot. */
  under?: boolean;
  onChoose?: () => void;
}

function Pill({ text, lit, room }: PillText) {
  return (
    <div className="pill-place">
      <div className={`card-pill ${lit ? "lit" : ""}`}>
        <FitText text={text} room={room} {...SMALL} held="center" />
      </div>
    </div>
  );
}

/** A whole card of the builder, its copies behind it and the words at its foot. */
export const PlacedCard = memo(function PlacedCard(props: PlacedCardProps) {
  const {
    card,
    moves,
    left,
    top,
    width,
    pile = 1,
    focused = false,
    pill,
    under = false,
    onChoose,
  } = props;
  useDrawn(drawn, moves, { card, left, top, width });
  return (
    <div
      ref={builder.poses.ref(moves)}
      className={`placed-card ${under ? "owned-card" : ""}`}
      style={{ left, top, width, height: width * CARD_SHAPE, fontSize: width / LETTERS }}
      onClick={onChoose}
    >
      {pile >= SHEETS.more && <div className="card-behind far" />}
      {pile >= SHEETS.pair && <div className="card-behind" />}
      {card.known ? (
        <DuelCard
          card={card}
          left={0}
          top={0}
          width={width}
          worded
          glow={focused ? "chosen" : "shadow"}
          look={card.missing > 0 ? "dim" : ""}
          onChoose={onChoose}
        />
      ) : (
        <div className={`lost-card ${focused ? "chosen" : ""}`}>{card.id}</div>
      )}
      {pill && <Pill {...pill} />}
    </div>
  );
});
