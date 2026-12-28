import { FitText } from "../../parts/FitText";
import {
  press,
  RARITIES,
  type Rarity,
  spaced,
  useMarketPlaces,
  useNumber,
  useWord,
} from "./market";
import { MarketCard } from "./MarketCard";
import { MarketHead, usePlaceName } from "./MarketFrame";
import { Hints, MarketBox, MarketIcon, RarityIcon, useShopText } from "./MarketParts";
import { ViewPanel } from "./ViewPanel";
import { type ShownCard, useShownCards } from "./shown-cards";
import { BODY, SMALL } from "./letters";

const GRID = { columns: 6, left: 39.3, top: 136, across: 132, down: 257.3, width: 121.3 };
const LABEL = { left: 2, down: 174.7, width: 117.3 };

function SpareCard({ card, focused }: { card: ShownCard; focused: boolean }) {
  const left = GRID.left + (card.slot % GRID.columns) * GRID.across;
  const top = GRID.top + Math.floor(card.slot / GRID.columns) * GRID.down;
  const count = useShopText("sell.count", { count: card.count });
  return (
    <>
      <MarketCard
        card={card}
        left={left}
        top={top}
        width={GRID.width}
        focused={focused}
        look={card.marked ? "" : "behind"}
      />
      <div
        className={`spare-label ${card.marked ? "chosen" : ""}`}
        style={{ left: left + LABEL.left, top: top + LABEL.down, width: LABEL.width }}
      >
        <div className="market-body">{count}</div>
        <div className="spare-worth market-small">
          <MarketIcon name="bits" />
          <span>{spaced(card.worth)}</span>
        </div>
      </div>
    </>
  );
}

function MarkedOf({ rarity }: { rarity: Rarity }) {
  const count = useMarketPlaces("sell.rarity.<n>.count").number(`${rarity}`);
  const bits = useMarketPlaces("sell.rarity.<n>.bits").number(`${rarity}`);
  const name = useShopText("result.group", { rarity: useShopText(`rarity.${rarity}`), count });
  if (count === 0) return null;
  return (
    <div className={`marked-of at-${rarity} market-small`}>
      <RarityIcon rarity={rarity} />
      <span className="marked-name">{name}</span>
      <MarketIcon name="bits" look="marked-coin" />
      <span>{spaced(bits)}</span>
    </div>
  );
}

const TRADES = ["bits", "points"] as const;
type Trade = (typeof TRADES)[number];

function Sum({ trade }: { trade: Trade }) {
  return (
    <div className="marked-sum market-body">
      <span className="marked-name">{useShopText(`sell.for_${trade}`)}</span>
      <MarketIcon name={trade} />
      <span>{spaced(useNumber(`sell.${trade}`))}</span>
    </div>
  );
}

function TradeChoice({ trade }: { trade: Trade }) {
  const chosen = useWord("sell.focus") === trade;
  const off = useNumber("sell.marked") === 0;
  const states = `${chosen ? "chosen" : ""} ${off ? "off" : ""}`;
  return (
    <div
      className={`market-choice trade-for of-${trade} ${states} market-body`}
      onClick={() => press(trade)}
    >
      <span className="marked-name">{useShopText(`sell.${trade}`)}</span>
      <MarketIcon name={trade} />
      <span>{spaced(useNumber(`sell.${trade}`))}</span>
    </div>
  );
}

function Marked() {
  const title = useShopText("sell.marked", { count: useNumber("sell.marked") });
  return (
    <MarketBox look="marked-box">
      <div className="market-box-title market-body gold ruled-title">
        <FitText text={title} room={370} {...BODY} />
      </div>
      {RARITIES.map((rarity) => (
        <MarkedOf key={rarity} rarity={rarity} />
      ))}
      <div className="marked-sums">
        {TRADES.map((trade) => (
          <Sum key={trade} trade={trade} />
        ))}
      </div>
    </MarketBox>
  );
}

/** The copies past a deck's, to hand in for bits or points. */
export function Spares() {
  const cards = useShownCards();
  const choosing = useWord("sell.focus") === "cards";
  const cursor = useNumber("card.cursor");
  const count = useNumber("keep");
  const none = useShopText("sell.none", { count });
  return (
    <>
      <ViewPanel>
        <MarketBox look="spares-box">
          <div className="market-box-title market-body gold">
            <FitText text={useShopText("sell.title")} room={400} {...BODY} />
          </div>
          <div className="spares-note market-small mut">
            <FitText
              text={useShopText("sell.note", { count })}
              room={390}
              {...SMALL}
              held="right"
            />
          </div>
          {cards.length === 0 && <div className="spares-none market-body soft">{none}</div>}
        </MarketBox>
        <Marked />
        {TRADES.map((trade) => (
          <TradeChoice key={trade} trade={trade} />
        ))}
        <MarketBox look="trade-about market-small soft">{useShopText("sell.about")}</MarketBox>
        <MarketHead title={useShopText("sell.title")} text={usePlaceName()} />
        <Hints
          hints={[
            { step: "nav_left", text: "choose", other: "nav_right" },
            { step: "confirm", text: choosing ? "mark" : "trade" },
            { step: "menu", text: "mark_all" },
            { step: "card_look", text: "to_trade" },
            { step: "cancel", text: "leave" },
          ]}
        />
      </ViewPanel>
      {cards.map((card) => (
        <SpareCard key={card.slot} card={card} focused={choosing && card.slot === cursor} />
      ))}
    </>
  );
}
