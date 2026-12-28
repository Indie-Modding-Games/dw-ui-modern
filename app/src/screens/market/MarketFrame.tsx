import { useText } from "../../contract/text";
import { FitText } from "../../parts/FitText";
import { type MarketTab, press, spaced, TABS, useFlag, useNumber, useWord } from "./market";
import { MarketBox, MarketIcon, MarketKey, useShopText } from "./MarketParts";
import { MONEY, NOTE, shop, TABS_ID } from "./motion/shop";
import { BODY, SMALL } from "./letters";

const HEAD_ROOM = 310;
const NOTES = [
  "no_money",
  "empty_spares",
  "won_only",
  "no_stock",
  "no_points",
  "exchanged",
  "in_deck",
];

export const usePlaceName = (): string => useText(useWord("place"));

/** What the view is, at the top. */
export function MarketHead({ title, text }: { title: string; text: string }) {
  return (
    <MarketBox look="market-head">
      <div className="market-title">
        <FitText text={title} room={HEAD_ROOM} {...BODY} />
      </div>
      <div className="market-small mut">
        <FitText text={text} room={HEAD_ROOM} {...SMALL} />
      </div>
    </MarketBox>
  );
}

export function MarketMoney() {
  return (
    <MarketBox look="market-money market-body" moves={MONEY}>
      <div className="market-line">
        <MarketIcon name="bits" />
        <span>{spaced(useNumber("money"))}</span>
      </div>
      <div className="market-line">
        <MarketIcon name="points" />
        <span>{spaced(useNumber("points"))}</span>
      </div>
    </MarketBox>
  );
}

export function MarketTabs({ view }: { view: MarketTab }) {
  const names = {
    buy: useShopText("tab.buy"),
    sell: useShopText("tab.sell"),
    album: useShopText("tab.album"),
  };
  const exchange = useFlag("exchange");
  return (
    <div className="market-tabs" ref={shop.poses.ref(TABS_ID)}>
      <MarketKey step="tab_previous" />
      {TABS.map((tab, at) =>
        tab === "buy" && exchange ? null : (
          <div
            key={tab}
            className={`market-tab ${tab === view ? "chosen" : ""}`}
            onClick={() => press(`tab:${at}`)}
          >
            {names[tab]}
          </div>
        ),
      )}
      <MarketKey step="tab_next" />
    </div>
  );
}

/** What the shop answers. */
export function MarketNote({ view }: { view: string }) {
  const note = useWord("note");
  const known = NOTES.includes(note);
  const text = useShopText(known ? `note.${note}` : "");
  if (!known) return null;
  return (
    <div
      className={`market-note market-body ${view === "buy" ? "high" : ""}`}
      ref={shop.poses.ref(NOTE)}
    >
      {text}
    </div>
  );
}
