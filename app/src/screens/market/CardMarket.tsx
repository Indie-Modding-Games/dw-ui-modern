import type { ComponentType } from "react";
import { useStep } from "../../contract/game";
import { Leaving } from "../../parts/motion/Leaving";
import { Stage } from "../../parts/Stage";
import { Scrim } from "../../parts/Scrim";
import "../../styles/market.css";
import "../../styles/market-rack.css";
import "../../styles/market-pack.css";
import "../../styles/market-odds.css";
import "../../styles/market-opening.css";
import "../../styles/market-result.css";
import "../../styles/market-spares.css";
import "../../styles/market-album.css";
import "../../styles/market-card.css";
import { Album } from "./Album";
import { CardFacts } from "./CardFacts";
import { Complete } from "./Complete";
import { Haul } from "./Haul";
import { isTab, useWord } from "./market";
import { pressStep } from "./market-steps";
import { MarketMoney, MarketNote, MarketTabs } from "./MarketFrame";
import { MONEY, shop, TABS_ID } from "./motion/shop";
import { BARE } from "./motion/shop-motion";
import { OpenedPack } from "./OpenedPack";
import { Opening } from "./Opening";
import { PackInside } from "./PackInside";
import { PackOdds } from "./PackOdds";
import { Rack } from "./Rack";
import { ShopFollower } from "./ShopFollower";
import { Spares } from "./Spares";

const VIEWS: Readonly<Record<string, ComponentType>> = {
  buy: Rack,
  pack: PackInside,
  odds: PackOdds,
  opening: Opening,
  opened: OpenedPack,
  haul: Haul,
  sell: Spares,
  album: Album,
  card: CardFacts,
  complete: Complete,
};
/** The shop of card packs: its rack, its packs opened, the spare copies and the album. */
export function CardMarket() {
  const view = useWord("view");
  useStep((step) => pressStep(step, view));
  const View = VIEWS[view];
  return (
    <Scrim look="market-scrim">
      <Stage>
        {View && <View />}
        <Leaving mover={shop} id={MONEY} on={!BARE.includes(view)}>
          <MarketMoney />
        </Leaving>
        <Leaving mover={shop} id={TABS_ID} on={isTab(view)}>
          {isTab(view) && <MarketTabs view={view} />}
        </Leaving>
        <MarketNote view={view} />
        <ShopFollower />
      </Stage>
    </Scrim>
  );
}
