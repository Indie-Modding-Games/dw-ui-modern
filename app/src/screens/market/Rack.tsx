import { memo } from "react";
import glow from "../../assets/market/glow.png";
import { useCardName } from "../../parts/cards/card-texts";
import { Fade, isFade } from "../../parts/Fade";
import { FitText } from "../../parts/FitText";
import { Amounts, useBuyHint, useIsSold } from "./Amounts";
import { ScarceBoxes, useBestCount, useScarceText } from "./luck";
import {
  countTo,
  type Pack,
  press,
  SCARCE,
  SCARCEST,
  shareOf,
  spaced,
  useChosenPack,
  useFlag,
  useLastOdds,
  useNumber,
  usePacks,
} from "./market";
import { MarketCard } from "./MarketCard";
import { MarketHead, usePlaceName } from "./MarketFrame";
import {
  Hints,
  MarketBar,
  MarketBox,
  MarketIcon,
  OddsLine,
  PackPicture,
  RarityIcon,
  SetSign,
  useFamilyName,
  useShopText,
} from "./MarketParts";
import { type ShownCard, useShownCards } from "./shown-cards";
import { ViewPanel } from "./ViewPanel";
import { useStock } from "./stock";
import { BODY, SMALL } from "./letters";

const CENTRE = 640;
const SHELF = 482.7;
const ROOM = 1206;
const WIDEST_PITCH = 176;
/** How tall a pack is drawn; its picture has room around it. */
const PACK = { height: 205, chosen: 301, share: 0.83, foot: 0.925, shape: 0.7 };
const PRICE = { width: 150.7, chosen: 166.7 };
const PIPS = 10;
const FEATURED = { left: 612, top: 557, width: 68 };

const useIsLucky = () => useNumber("luck.ss_at") > 0;

interface OnRackProps {
  pack: Pack;
  slot: number;
  /** Of its middle. */
  centre: number;
  chosen: boolean;
}

const RackPack = memo(function RackPack({ pack, slot, centre, chosen }: OnRackProps) {
  const height = (chosen ? PACK.chosen : PACK.height) / PACK.share;
  const width = height * PACK.shape;
  const locked = pack.price === 0 && pack.free === 0;
  return (
    <div
      className={`rack-pack ${locked ? "locked" : ""}`}
      style={{
        left: centre - width / 2,
        top: SHELF + 2 - height * PACK.foot,
        width,
        height,
        zIndex: chosen ? 2 : 1,
      }}
      onClick={() => press(`pack:${slot}`)}
    >
      <img className="pack-shadow" src={glow} />
      {chosen && <img className={`pack-glow of-${pack.id}`} src={glow} />}
      <PackPicture pack={pack.id} part="front" />
      {locked && <MarketIcon name="lock" look="pack-lock" />}
    </div>
  );
});

const PriceTag = memo(function PriceTag({ pack, slot, centre, chosen }: OnRackProps) {
  const free = useShopText("free", { count: pack.free });
  const won = useShopText("won");
  const owned = useShopText("owned", { owned: pack.owned, total: pack.total });
  const width = chosen ? PRICE.chosen : PRICE.width;
  const text = pack.free > 0 ? free : pack.price > 0 ? spaced(pack.price) : won;
  return (
    <div
      className={`price-tag ${chosen ? "chosen" : ""} ${pack.price === 0 ? "won" : ""}`}
      style={{ left: centre - width / 2, width }}
      onClick={() => press(`pack:${slot}`)}
    >
      <div className="price-line">
        {pack.price > 0 && pack.free === 0 && <MarketIcon name="bits" />}
        <span>{text}</span>
      </div>
      <div className="price-owned">{owned}</div>
    </div>
  );
});

function PacksOnRack() {
  const packs = usePacks();
  const cursor = useNumber("pack.cursor");
  const pitch = Math.min(WIDEST_PITCH, ROOM / Math.max(1, packs.length));
  const placed = packs.map((pack, slot) => ({
    pack,
    slot,
    centre: CENTRE + (slot - (packs.length - 1) / 2) * pitch,
    chosen: slot === cursor,
  }));
  return (
    <>
      <MarketBox look="rack" />
      {placed.map((each) => (
        <RackPack key={each.slot} {...each} />
      ))}
      <div className="rack-shelf">
        <Fade name="shelf" />
      </div>
      {placed.map((each) => (
        <PriceTag key={each.slot} {...each} />
      ))}
    </>
  );
}

function SetInfo({ pack }: { pack: Pack }) {
  const missing = pack.total - pack.owned;
  const name = useFamilyName(pack.id);
  const inside = useShopText("inside", { count: useNumber("size") });
  const left = useShopText(missing > 0 ? "missing" : "complete_set", { count: missing });
  return (
    <div className="info-set">
      <SetSign set={pack.id} look="info-sign" />
      <div className="info-name market-title">
        <FitText text={name} room={220} {...BODY} />
      </div>
      <div className="info-inside market-small soft">
        <FitText text={inside} room={116} {...SMALL} />
      </div>
      <div className="info-missing market-small">
        <FitText text={left} room={116} {...SMALL} held="right" />
      </div>
      <MarketBar
        look="info-bar"
        fills={isFade(pack.id) ? [{ name: pack.id, share: shareOf(pack.owned, pack.total) }] : []}
      />
    </div>
  );
}

const LuckInfo = memo(function LuckInfo() {
  const { odds, last } = useLastOdds();
  const lucky = useIsLucky();
  const card = useShopText(last === null ? "each_card" : "card_number", { number: last ?? 0 });
  const scarce = useScarceText();
  const best = useBestCount();
  const since = useNumber("luck.since_ss");
  const at = useNumber("luck.ss_at");
  return (
    <div className="info-luck">
      <div className="info-last market-small mut">
        <FitText text={card} room={88} {...SMALL} />
      </div>
      <OddsLine look={`info-odds ${lucky ? "" : "plain"}`} odds={odds} />
      {lucky && (
        <>
          <RarityIcon rarity={SCARCE} look="info-scarce" />
          <ScarceBoxes look="info-boxes" />
          <div className="info-scarce-text market-small lab">
            <FitText text={scarce} room={184} {...SMALL} held="right" />
          </div>
          <RarityIcon rarity={SCARCEST} look="info-best" />
          <MarketBar look="info-best-bar" fills={[{ name: "gold", share: shareOf(since, at) }]} />
          <div className="info-best-text market-small gold">{best}</div>
        </>
      )}
    </div>
  );
});

function FeaturedInfo({ card }: { card: ShownCard }) {
  const name = useCardName(card.id, card.original);
  const kind = useShopText("featured");
  const sure = useShopText(useFlag("luck.featured_sure") ? "featured_sure" : "featured_half");
  return (
    <div className="info-featured">
      <div className="market-body gold">
        <FitText text={name} room={160} {...BODY} />
      </div>
      <div className="featured-kind market-small">
        <FitText text={kind} room={172} {...SMALL} />
      </div>
      <div className="featured-sure market-small lab">{sure}</div>
    </div>
  );
}

/** For a pack without a featured card: how it is come by. */
function PlainInfo({ won }: { won: boolean }) {
  const total = useNumber("duel_wins");
  const count = useNumber("duels_won");
  const fresh = useNumber("always_new") > 0;
  const kind = useShopText(won ? "won_note" : "");
  const key = fresh ? "new_note" : won ? "won_wins" : "won_note";
  const text = useShopText(key, { count, total });
  return (
    <div className={`info-featured plain ${won ? "won" : ""}`}>
      <div className="featured-kind market-small">{kind}</div>
      <div className="featured-sure market-small lab">{text}</div>
    </div>
  );
}

function StockBox() {
  const stock = useStock();
  if (!stock) return null;
  const each = Math.max(1, stock.size / PIPS);
  const lookOf = (packs: number) =>
    packs < stock.left ? "here" : packs < stock.left + stock.coming ? "coming" : "";
  return (
    <MarketBox look="stock-box">
      <div className="market-small gold">
        <FitText text={stock.leftText} room={286} {...SMALL} />
      </div>
      <div className="stock-pips">
        {countTo(PIPS)
          .map((pip) => pip * each)
          .filter((packs) => packs < stock.size)
          .map((packs) => (
            <div key={packs} className={`stock-pip ${lookOf(packs)}`} />
          ))}
      </div>
      <div className="market-small lab">
        <FitText text={stock.moreText} room={286} {...SMALL} />
      </div>
    </MarketBox>
  );
}

/** What the chosen pack holds. */
function PackInfo() {
  const pack = useChosenPack();
  const [featured] = useShownCards();
  const won = useNumber("duel_wins") > 0;
  return (
    <>
      <MarketBox look={`market-info ${won ? "won" : ""}`}>
        <SetInfo pack={pack} />
        <LuckInfo />
        {featured ? <FeaturedInfo card={featured} /> : <PlainInfo won={won} />}
      </MarketBox>
    </>
  );
}

function FeaturedCard() {
  const [featured] = useShownCards();
  return featured ? <MarketCard card={featured} {...FEATURED} /> : null;
}

function RackHead() {
  return <MarketHead title={useShopText("title")} text={usePlaceName()} />;
}

function RackHints() {
  const sold = useIsSold();
  const buying = useBuyHint({ step: "confirm", text: "buy" });
  return (
    <Hints
      hints={[
        { step: "nav_left", text: "pack", other: "nav_right" },
        sold ? { step: "nav_up", text: "amount", other: "nav_down" } : null,
        buying,
        { step: "card_look", text: "inside" },
        { step: "menu", text: "cards" },
        { step: "cancel", text: "leave" },
      ]}
    />
  );
}

/** The packs on sale; each part reads its own values, so a step of the cursor renders few of them. */
export function Rack() {
  return (
    <>
      <ViewPanel>
        <PacksOnRack />
        <PackInfo />
        <StockBox />
        <Amounts look="amount" nameRooms={[210, 210, 140]} waitRoom={200} waitHeld="right" />
        <RackHead />
        <RackHints />
      </ViewPanel>
      <FeaturedCard />
    </>
  );
}
