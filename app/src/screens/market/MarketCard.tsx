import type { ReactNode } from "react";
import glow from "../../assets/market/glow.png";
import shine from "../../assets/market/shine.png";
import { DuelCard } from "../../parts/cards/DuelCard";
import { useDrawn } from "../../parts/motion/drawn";
import { useHeld } from "../../parts/motion/held";
import { press, type Rarity } from "./market";
import { MarketIcon, RarityIcon } from "./MarketParts";
import { cardId, drawn, labelId, shop, turningOf } from "./motion/shop";
import type { ShownCard } from "./shown-cards";

export interface MarketCardProps {
  card: ShownCard;
  left: number;
  top: number;
  width: number;
  turn?: number;
  layer?: number;
  focused?: boolean;
  /** The rarity whose light is round it. */
  rim?: Rarity;
  /** The back it shows, face down. */
  down?: string;
  look?: string;
  /** Without its rarity. */
  plain?: boolean;
  /** What moves it, for one that is on its way out. */
  moves?: string;
}

/** A card of the shop, with its rarity. */
export function MarketCard(props: MarketCardProps) {
  const { card, rim, down, focused = false, plain = false, moves, ...place } = props;
  const id = moves ?? cardId(card.slot);
  const back = useHeld<string>(shop.held, turningOf(id));
  useDrawn(moves === undefined ? drawn : null, card.slot, props);
  return (
    <DuelCard
      {...place}
      card={card}
      down={down}
      moved={{ mover: shop, id, back }}
      glow={focused ? "chosen" : "shadow"}
      light={
        rim === undefined ? undefined : <img className={`card-light light-${rim}`} src={glow} />
      }
      onChoose={moves === undefined ? () => press(`card:${card.slot}`) : undefined}
    >
      {card.shiny && down === undefined && <img className="card-shine" src={shine} />}
      {!plain && down === undefined && <RarityIcon rarity={card.rarity} look="card-badge" />}
    </DuelCard>
  );
}

export type LabelLook = "new" | "have" | "spare" | "of-box";

interface LabelProps {
  left: number;
  top: number;
  width: number;
  look: LabelLook;
  /** The place of the card that it is about. */
  of: number;
  children: ReactNode;
}

/** A word under a card. */
export function CardLabel({ left, top, width, look, of, children }: LabelProps) {
  return (
    <div className="card-label" ref={shop.poses.ref(labelId(of))} style={{ left, top, width }}>
      <span className={`label-word ${look}`}>{children}</span>
    </div>
  );
}
