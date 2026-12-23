import type { ComponentType } from "react";
import { useStep } from "../../contract/game";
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
import { press, useWord } from "./market";
import { isTab, MarketMoney, MarketNote, MarketTabs } from "./MarketFrame";
import { OpenedPack } from "./OpenedPack";
import { Opening } from "./Opening";
import { PackInside } from "./PackInside";
import { PackOdds } from "./PackOdds";
import { Rack } from "./Rack";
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
/** The views without the player's money. */
const BARE = ["opening", "complete"];

/** What the shop calls the steps it takes. */
const ACTIONS: Readonly<Record<string, string>> = {
  up: "up",
  down: "down",
  left: "left",
  right: "right",
  confirm: "confirm",
  cancel: "cancel",
  menu: "menu",
  card_look: "view",
  card_redraw: "all",
  tab_previous: "tab_previous",
  tab_next: "tab_next",
};

function actionOf(step: string, view: string): string | undefined {
  if (step === "menu" && view !== "opening") return "all";
  if (step === "card_redraw" && isTab(view)) return undefined;
  return ACTIONS[step];
}

/** The shop of card packs: its rack, its packs opened, the spare copies and the album. */
export function CardMarket() {
  const view = useWord("view");
  useStep((step) => {
    const action = actionOf(step, view);
    if (action) press(action);
  });
  const View = VIEWS[view];
  return (
    <Scrim look="market-scrim">
      <Stage>
        {View && <View />}
        {!BARE.includes(view) && <MarketMoney />}
        {isTab(view) && <MarketTabs view={view} />}
        <MarketNote view={view} />
      </Stage>
    </Scrim>
  );
}
