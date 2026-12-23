import glow from "../../assets/market/glow.png";
import { useCardName } from "../../parts/cards/card-texts";
import { Lights } from "./Lights";
import {
  RARITIES,
  type Rarity,
  SCARCEST,
  useChosenPack,
  useMarketPlaces,
  useNumber,
  useWord,
} from "./market";
import { MarketCard } from "./MarketCard";
import { type Hint, Hints, MarketBox, PackPicture, RarityIcon, useShopText } from "./MarketParts";
import { type ShownCard, useShownCards } from "./shown-cards";

const TEAR_WIDTH = 310.7;
const CENTRE = 640;
/** The cards face down, in a fan; the last one is larger. */
const FAN = { width: 176, large: 193.3, across: 212, top: 207, drop: 9.3, raise: 31, turn: 3 };
const SHOWN = { left: 466.7, top: 78.7, width: 346.7 };
const DEFAULT_BACK = "book";

const SKIP: Hint = { step: "menu", text: "skip" };

function TellLight({ light }: { light: Rarity }) {
  return (
    <div className="tell">
      <img className={`tell-light light-${light}`} src={glow} />
      <span>{useShopText(`light.${light}`)}</span>
    </div>
  );
}

function Sealed({ pack }: { pack: string }) {
  const tear = useNumber("open.tear");
  return (
    <>
      <MarketBox look="light-tells market-small">
        <div className="tells-title gold">{useShopText("light.title")}</div>
        {RARITIES.map((light) => (
          <TellLight key={light} light={light} />
        ))}
      </MarketBox>
      <div className="open-pack">
        <PackPicture pack={pack} part="hero" />
      </div>
      <div className="tear">
        <div className="tear-line" />
        <div className="tear-done" style={{ width: (TEAR_WIDTH * tear) / 100 }} />
      </div>
      <Hints look="opening" hints={[{ step: "confirm", text: "tear" }, SKIP]} />
    </>
  );
}

function Torn({ pack }: { pack: string }) {
  return (
    <>
      <div className="open-pack torn">
        <PackPicture pack={pack} part="body" />
      </div>
      <img className="open-flash" src={glow} />
      <div className="open-strip">
        <PackPicture pack={pack} part="strip" />
      </div>
      <Hints look="opening" hints={[SKIP]} />
    </>
  );
}

/** The back that a set gives, which its packs' cards have. */
function useBackOf(pack: string): string {
  const ids = useMarketPlaces("album.set.<n>.id");
  const backs = useMarketPlaces("album.set.<n>.back");
  for (let set = 0; set < ids.rows; set++) {
    if (ids.text(`${set}`) === pack) return backs.text(`${set}`);
  }
  return DEFAULT_BACK;
}

function Backs({ pack, cards }: { pack: string; cards: readonly ShownCard[] }) {
  const cursor = useNumber("card.cursor");
  const back = useBackOf(pack);
  const title = useShopText("opening.backs", { count: cards.length });
  return (
    <>
      {cards.map((card, slot) => {
        const place = slot - (cards.length - 1) / 2;
        const last = slot === cards.length - 1;
        const width = last ? FAN.large : FAN.width;
        return (
          <MarketCard
            key={slot}
            card={card}
            left={CENTRE + place * FAN.across - width / 2 + (last ? 9 : 0)}
            top={FAN.top + place * place * FAN.drop - (last ? FAN.raise : 0)}
            width={width}
            turn={place * FAN.turn}
            rim={card.rarity}
            down={card.marked ? undefined : back}
            focused={slot === cursor}
            layer={slot === cursor ? 2 : 1}
          />
        );
      })}
      <div className="opening-title market-title">{title}</div>
      <Hints
        look="opening"
        hints={[
          { step: "nav_left", text: "choose", other: "nav_right" },
          { step: "confirm", text: "turn" },
          { step: "card_redraw", text: "turn_all" },
          SKIP,
        ]}
      />
    </>
  );
}

/** The best card there is, on its own. */
function Shown({ card }: { card: ShownCard }) {
  const word = useShopText("opening.ss");
  const news = useShopText(card.isNew ? "opening.new" : "have", { count: card.copies });
  const text = useShopText(card.featured ? "opening.featured" : "opening.other");
  const name = useCardName(card.id, card.original);
  return (
    <>
      <MarketCard card={card} {...SHOWN} rim={SCARCEST} plain />
      <RarityIcon rarity={SCARCEST} look="shown-badge" />
      <div className="shown-left">
        <div className="market-big">{word}</div>
        <div className="market-body gold">{news}</div>
      </div>
      <div className="shown-right">
        <div className="market-big">{name}</div>
        <div className="shown-text market-small">{text}</div>
      </div>
      <Hints look="opening" hints={[{ step: "confirm", text: "next" }]} />
    </>
  );
}

function PackCount() {
  const pack = useNumber("open.pack");
  const packs = useNumber("open.packs");
  const text = useShopText(pack > packs ? "tag.box" : "opening.count", { pack, packs });
  return packs > 1 ? <div className="opening-count market-small soft">{text}</div> : null;
}

/** A pack opened: whole, torn, its cards face down and the best one on its own. */
export function Opening() {
  const stage = useWord("open.stage");
  const { id } = useChosenPack();
  const cards = useShownCards();
  const card = cards[useNumber("card.cursor")];
  return (
    <>
      <Lights light={useNumber("open.light")} look={stage} />
      {stage !== "shown" && <PackCount />}
      {stage === "sealed" && <Sealed pack={id} />}
      {stage === "torn" && <Torn pack={id} />}
      {stage === "backs" && <Backs pack={id} cards={cards} />}
      {stage === "shown" && card && <Shown card={card} />}
    </>
  );
}
