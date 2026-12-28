import glow from "../../assets/market/glow.png";
import { useCardName } from "../../parts/cards/card-texts";
import { FitText } from "../../parts/FitText";
import { Amounts, useBuyHint, useIsSold } from "./Amounts";
import { ScarceBoxes, useBestCount, useScarceText } from "./luck";
import {
  type CardGroup,
  countTo,
  SCARCE,
  SCARCEST,
  shareOf,
  useBestChance,
  useCardGroups,
  useChosenPack,
  useFlag,
  useLastOdds,
  useMarketPlaces,
  useNumber,
} from "./market";
import { MarketCard } from "./MarketCard";
import { MarketHead } from "./MarketFrame";
import {
  Hints,
  MarketBar,
  MarketBox,
  OddsBar,
  OddsLine,
  PackPicture,
  RarityIcon,
  useFamilyName,
  usePackName,
  useShopText,
} from "./MarketParts";
import { type ShownCard, useShownCards } from "./shown-cards";
import { ViewPanel } from "./ViewPanel";
import { useStock } from "./stock";
import { BODY, SMALL } from "./letters";

const PILLAR = { across: 13, low: 6.7, room: 54.7 };
const FEATURED = { left: 856, top: 341, width: 102 };
const SURE = 100;

/** "Card 1" or "Cards 1 to 4". */
export function useGroupName({ first, last }: CardGroup): string {
  const one = useShopText("card_number", { number: first });
  const many = useShopText("card_range", { first, last });
  return first === last ? one : many;
}

function Group({ group, at }: { group: CardGroup; at: number }) {
  const name = useGroupName(group);
  const always = useShopText("has.always");
  return (
    <div className={`has-group at-${at}`}>
      <div className="market-small">{name}</div>
      {group.odds.includes(SURE) && <div className="has-note market-small mut">{always}</div>}
      <OddsBar look="has-bar" odds={group.odds} />
      <OddsLine look="has-odds" odds={group.odds} />
    </div>
  );
}

function LastCard() {
  const { odds, last } = useLastOdds();
  const name = useShopText("has.last", { number: last ?? 0 });
  const note = useShopText("has.last_note");
  if (last === null) return null;
  return (
    <div className="has-last">
      <div className="market-small gold">{name}</div>
      <div className="has-note market-small mut">{note}</div>
      <OddsBar look="last-bar" odds={odds} />
      <OddsLine look="last-odds" odds={odds} />
    </div>
  );
}

function Contents() {
  const shiny = useNumber("shiny_one_in");
  return (
    <MarketBox look="pack-has">
      <div className="market-box-title market-title ruled-title">
        <FitText text={useShopText("has.title")} room={380} {...BODY} />
      </div>
      {useCardGroups().map((group, at) => (
        <Group key={at} group={group} at={at} />
      ))}
      <LastCard />
      <div className="has-shiny market-small mut">
        {useShopText(shiny > 0 ? "has.shiny" : "has.new", { count: shiny })}
      </div>
    </MarketBox>
  );
}

function LastPacks() {
  const count = useNumber("luck.last.count");
  const opened = useNumber("luck.opened");
  const best = useMarketPlaces("luck.last.<n>");
  const none = useShopText("recent.none");
  return (
    <MarketBox look="recent-packs">
      <div className="recent-title market-small gold">
        <FitText text={useShopText("recent.title")} room={200} {...SMALL} />
      </div>
      <div className="recent-note market-small mut">
        <FitText text={useShopText("recent.note")} room={182} {...SMALL} held="right" />
      </div>
      {count === 0 && <div className="recent-none market-small mut">{none}</div>}
      <div className="recent-list">
        {countTo(count).map((slot) => (
          <div key={slot} className="recent-pack market-small mut">
            <RarityIcon rarity={best.number(`${slot}`)} />
            <div>{opened - count + slot + 1}</div>
          </div>
        ))}
      </div>
    </MarketBox>
  );
}

/** One pillar for each pack without the best card, as tall as its chance in it. */
function BestPillars() {
  const since = useNumber("luck.since_ss");
  const from = useNumber("luck.ss_from");
  const chance = useBestChance();
  return (
    <div className="luck-pillars">
      {countTo(useNumber("luck.ss_at")).map((pack) => (
        <div
          key={pack}
          className={`luck-pillar ${pack < since ? "passed" : pack + 1 >= from ? "rising" : ""}`}
          style={{
            left: pack * PILLAR.across,
            height: PILLAR.low + (chance(pack) / 100) * PILLAR.room,
          }}
        />
      ))}
    </div>
  );
}

function Luck({ card }: { card: ShownCard | undefined }) {
  const sure = useFlag("luck.featured_sure") ? "sure" : "open";
  const name = useCardName(card?.id ?? -1, card?.original ?? "");
  const from = useNumber("luck.ss_from");
  const at = useNumber("luck.ss_at");
  return (
    <>
      <div className="luck-scarce">
        <RarityIcon rarity={SCARCE} look="luck-icon" />
        <div className="luck-name market-small">
          <FitText text={useShopText("luck.s")} room={130} {...SMALL} />
        </div>
        <div className="luck-count market-small lab">
          <FitText text={useScarceText()} room={220} {...SMALL} held="right" />
        </div>
        <ScarceBoxes look="luck-row" />
      </div>
      <div className="luck-best">
        <RarityIcon rarity={SCARCEST} look="luck-icon" />
        <div className="luck-name market-small">{useShopText("rarity.3")}</div>
        <div className="luck-count market-small gold">{useBestCount()}</div>
        <BestPillars />
        <div className="luck-packs market-small mut">
          <span>1</span>
          <FitText
            text={useShopText("luck.rises", { count: from })}
            room={300}
            {...SMALL}
            held="center"
          />
          <span>{at}</span>
        </div>
      </div>
      <div className="luck-featured">
        <div className="market-body gold">
          <FitText text={name} room={270} {...BODY} />
        </div>
        <div className="luck-kind market-small mut">
          <FitText text={useShopText("featured")} room={270} {...SMALL} />
        </div>
        <div className="luck-sure market-small">{useShopText(`luck.${sure}`)}</div>
        <div className="market-small soft">{useShopText(`luck.${sure}_why`)}</div>
      </div>
    </>
  );
}

/** For a pack where luck does not change. */
function PlainLuck() {
  const total = useNumber("duel_wins");
  const count = useNumber("duels_won");
  const none = useShopText("luck.none");
  const won = useShopText("won_note");
  const wins = useShopText("won_wins", { count, total });
  return (
    <>
      <div className="luck-none market-small soft">{none}</div>
      {total > 0 && (
        <div className="luck-won">
          <div className="market-small lab">{won}</div>
          <div className="market-small">{wins}</div>
          <MarketBar look="luck-wins" fills={[{ name: "gold", share: shareOf(count, total) }]} />
        </div>
      )}
    </>
  );
}

function Notes() {
  const pack = useChosenPack();
  const stock = useStock();
  const sold = useIsSold();
  const fresh = useNumber("always_new") > 0;
  const owned = useShopText("have_cards", { owned: pack.owned, total: pack.total });
  const spares = useShopText(fresh ? "new_note" : "spares_note");
  const left = sold && stock ? `${stock.leftText}  -  ${stock.moreText}` : "";
  return (
    <MarketBox look="pack-notes market-small">
      <FitText text={owned} room={340} {...SMALL} />
      <div className="lab">
        <FitText text={left} room={490} {...SMALL} held="center" />
      </div>
      <div className="mut">
        <FitText text={spares} room={370} {...SMALL} held="right" />
      </div>
    </MarketBox>
  );
}

/** What the chosen pack holds and the player's luck with it. */
export function PackInside() {
  const pack = useChosenPack();
  const lucky = useNumber("luck.ss_at") > 0;
  const [featured] = useShownCards();
  const name = usePackName(pack.id);
  const sold = useIsSold();
  const buying = useBuyHint({ step: "confirm", text: "buy" });
  return (
    <>
      <ViewPanel>
        <img className={`hero-light of-${pack.id}`} src={glow} />
        <div className="hero-pack">
          <PackPicture pack={pack.id} part="hero" />
        </div>
        <Contents />
        <LastPacks />
        <MarketBox look="pack-luck">
          <div className="market-box-title market-title ruled-title">
            <FitText text={useShopText("luck.title", { pack: name })} room={390} {...BODY} />
          </div>
          {lucky ? <Luck card={featured} /> : <PlainLuck />}
        </MarketBox>
        <Amounts look="pack-order" nameRooms={[156, 156, 156]} waitRoom={255} />
        <Notes />
        <MarketHead
          title={useFamilyName(pack.id)}
          text={useShopText("pack_title", { pack: name })}
        />
        <Hints
          hints={[
            sold ? { step: "nav_left", text: "amount", other: "nav_right" } : null,
            buying,
            { step: "card_look", text: "odds" },
            { step: "menu", text: "cards" },
            { step: "cancel", text: "back" },
          ]}
        />
      </ViewPanel>
      {lucky && featured && <MarketCard card={featured} {...FEATURED} />}
    </>
  );
}
