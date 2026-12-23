import type { ReactNode } from "react";
import glow from "../../assets/market/glow.png";
import shine from "../../assets/market/shine.png";
import { DuelCard } from "../../parts/cards/DuelCard";
import { press, type Rarity } from "./market";
import { MarketIcon, RarityIcon } from "./MarketParts";
import type { ShownCard } from "./shown-cards";

interface MarketCardProps {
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
}

/** A card of the shop, with its rarity. */
export function MarketCard(props: MarketCardProps) {
  const { card, rim, down, focused = false, plain = false, ...place } = props;
  return (
    <DuelCard
      {...place}
      card={card}
      down={down}
      glow={focused ? "chosen" : "shadow"}
      light={
        rim === undefined ? undefined : <img className={`card-light light-${rim}`} src={glow} />
      }
      onChoose={() => press(`card:${card.slot}`)}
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
  children: ReactNode;
}

/** A word under a card. */
export function CardLabel({ left, top, width, look, children }: LabelProps) {
  return (
    <div className="card-label" style={{ left, top, width }}>
      <span className={`label-word ${look}`}>{children}</span>
    </div>
  );
}
