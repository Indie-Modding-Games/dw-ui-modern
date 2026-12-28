import { CardBack } from "../../parts/cards/DuelCard";
import { isFade } from "../../parts/Fade";
import { FitText } from "../../parts/FitText";
import {
  countTo,
  press,
  RARITIES,
  type Rarity,
  shareOf,
  useFlag,
  useMarketPlaces,
  useNumber,
} from "./market";
import { MarketCard } from "./MarketCard";
import { MarketHead } from "./MarketFrame";
import {
  Hints,
  MarketBar,
  MarketBox,
  MarketIcon,
  RarityIcon,
  SetSign,
  Trophy,
  useFamilyName,
  usePackName,
  useShopText,
} from "./MarketParts";
import { type ShownCard, useShownCards } from "./shown-cards";
import { ViewPanel } from "./ViewPanel";
import { BODY, SMALL } from "./letters";

const GRID = { columns: 13, left: 360, top: 134.7, across: 68.3, down: 92, width: 63.3 };

interface CardSet {
  id: string;
  back: string;
  owned: number;
  total: number;
}

function useCardSets(): CardSet[] {
  const ids = useMarketPlaces("album.set.<n>.id");
  const backs = useMarketPlaces("album.set.<n>.back");
  const owned = useMarketPlaces("album.set.<n>.owned");
  const total = useMarketPlaces("album.set.<n>.total");
  return countTo(useNumber("album.set.count")).map((set) => ({
    id: ids.text(`${set}`),
    back: backs.text(`${set}`),
    owned: owned.number(`${set}`),
    total: total.number(`${set}`),
  }));
}

function SetRow({ set, at, chosen }: { set: CardSet; at: number; chosen: boolean }) {
  const count = useShopText("owned", { owned: set.owned, total: set.total });
  const whole = set.owned >= set.total;
  return (
    <div
      className={`market-choice set-row at-${at} ${chosen ? "chosen" : ""}`}
      onClick={() => press(`set:${at}`)}
    >
      <SetSign set={set.id} look="set-sign" />
      <div className="set-name market-body">{usePackName(set.id)}</div>
      <MarketBar
        look="set-bar"
        fills={isFade(set.id) ? [{ name: set.id, share: shareOf(set.owned, set.total) }] : []}
      />
      <div className="set-count market-small">{count}</div>
      <div className={`set-back ${whole ? "" : "missing"}`}>
        <CardBack name={set.back} />
      </div>
    </div>
  );
}

function RarityCount({ rarity }: { rarity: Rarity }) {
  const owned = useMarketPlaces("rarity.<n>.owned").number(`${rarity}`);
  const total = useMarketPlaces("rarity.<n>.total").number(`${rarity}`);
  return (
    <div className="page-rarity market-small soft">
      <RarityIcon rarity={rarity} />
      <span>{useShopText("owned", { owned, total })}</span>
    </div>
  );
}

function Page({ set, cards }: { set: CardSet | undefined; cards: readonly ShownCard[] }) {
  const missing = useFlag("album.missing");
  const title = useFamilyName(set?.id ?? "");
  const count = useShopText(missing ? "album.missing" : "album.cards", { count: cards.length });
  const none = useShopText("album.none_missing");
  return (
    <>
      <MarketBox look="album-page">
        <div className="page-top">
          <div className="page-title market-body gold">
            <FitText text={title} room={290} {...BODY} />
          </div>
          {[...RARITIES].reverse().map((rarity) => (
            <RarityCount key={rarity} rarity={rarity} />
          ))}
        </div>
        <div className="page-count market-small mut">
          <FitText text={count} room={220} {...SMALL} held="right" />
        </div>
        {cards.length === 0 && <div className="page-none market-body soft">{none}</div>}
      </MarketBox>
    </>
  );
}

function PageCards({ cards }: { cards: readonly ShownCard[] }) {
  const cursor = useNumber("card.cursor");
  return (
    <>
      {cards.map((card) => (
        <MarketCard
          key={card.slot}
          card={card}
          left={GRID.left + (card.slot % GRID.columns) * GRID.across}
          top={GRID.top + Math.floor(card.slot / GRID.columns) * GRID.down}
          width={GRID.width}
          look={card.copies === 0 ? "lacking" : ""}
          focused={card.slot === cursor}
          layer={card.slot === cursor ? 2 : 1}
        />
      ))}
    </>
  );
}

const STEPS = 4;
const LAST_STEP = STEPS - 1;
/** The bar of the whole collection and the steps under it. */
const GOAL = { left: 31.7, width: 1060, step: 440, moved: 18, owned: 80 };

interface StepProps {
  at: number;
  id: string;
  cards: number;
  done: boolean;
  total: number;
}

function CollectionStep({ at, id, cards, done, total }: StepProps) {
  const last = at === LAST_STEP;
  const prize = useShopText(last ? "complete.table_name" : `prize.${id}`);
  const centre = GOAL.left + (cards / Math.max(1, total)) * GOAL.width;
  const left = last ? centre + GOAL.moved - GOAL.step : centre - GOAL.step / 2;
  return (
    <div className={`goal-step ${last ? "last" : ""} ${done ? "done" : ""}`} style={{ left }}>
      <MarketIcon name={done ? "step-done" : "step-open"} />
      <div className="market-small">
        <FitText
          text={`${cards} · ${prize}`}
          room={last ? 150 : 240}
          {...SMALL}
          held={last ? "right" : "center"}
        />
      </div>
    </div>
  );
}

/** How far the whole collection is and what each step of it gives. */
function Goal() {
  const owned = useNumber("album.owned");
  const total = useNumber("album.total");
  const ids = useMarketPlaces("album.step.<n>.id");
  const cards = useMarketPlaces("album.step.<n>.cards");
  const done = useMarketPlaces("album.step.<n>.done");
  const share = shareOf(owned, total);
  const steps = useShopText("album.steps", {
    done: useNumber("album.steps_done"),
    total: useNumber("album.steps"),
  });
  return (
    <MarketBox look="album-goal">
      <div className="goal-title market-body gold">
        <FitText text={useShopText("album.goal")} room={220} {...BODY} />
      </div>
      <div className="goal-steps market-small soft">
        <FitText text={steps} room={260} {...SMALL} />
      </div>
      <div className="goal-note market-small mut">
        <FitText text={useShopText("album.backs")} room={580} {...SMALL} held="right" />
      </div>
      <MarketBar look="goal-share" fills={[{ name: "gold", share }]} />
      <div
        className="goal-owned market-small"
        style={{ left: GOAL.left + (share / 100) * GOAL.width - GOAL.owned / 2 }}
      >
        {owned}
      </div>
      {countTo(Math.min(STEPS, useNumber("album.step.count"))).map((at) => (
        <CollectionStep
          key={at}
          at={at}
          id={ids.text(`${at}`)}
          cards={cards.number(`${at}`)}
          done={done.on(`${at}`)}
          total={total}
        />
      ))}
      <Trophy look="goal-trophy" />
    </MarketBox>
  );
}

/** The cards of each set, the ones the player has and the ones missing. */
export function Album() {
  const sets = useCardSets();
  const chosen = useNumber("album.set");
  const missing = useFlag("album.missing");
  const cards = useShownCards();
  const title = useShopText(useFlag("exchange") ? "exchange.title" : "album.title");
  const text = useShopText("have_cards", {
    owned: useNumber("album.owned"),
    total: useNumber("album.total"),
  });
  return (
    <>
      <ViewPanel>
        <MarketBox look="album-sets">
          {sets.map((set, at) => (
            <SetRow key={at} set={set} at={at} chosen={at === chosen} />
          ))}
        </MarketBox>
        <Page set={sets[chosen]} cards={cards} />
        <Goal />
        <MarketHead title={title} text={text} />
        <Hints
          hints={[
            { step: "nav_up", text: "set", other: "nav_down" },
            { step: "nav_left", text: "card", other: "nav_right" },
            { step: "confirm", text: "look" },
            { step: "menu", text: missing ? "all_cards" : "missing" },
            { step: "cancel", text: "leave" },
          ]}
        />
      </ViewPanel>
      <PageCards cards={cards} />
    </>
  );
}
