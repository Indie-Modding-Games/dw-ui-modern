import {
  RARITIES,
  type Rarity,
  SCARCE,
  SCARCEST,
  useChosenPack,
  useFlag,
  useNumber,
} from "./market";
import { CardLabel, MarketCard } from "./MarketCard";
import { MarketHead } from "./MarketFrame";
import { Hints, MarketBox, RarityIcon, usePackName, useShopText } from "./MarketParts";
import { Progress } from "./Progress";
import { ViewPanel } from "./ViewPanel";
import { type ShownCard, useDeckHint, useShownCards } from "./shown-cards";

const CARD_SHAPE = 1.36;
/** Between two cards side by side, at most. */
const PITCH = 1.09;
const SHORTEST_ROW = 6;

interface GroupPlace {
  left: number;
  top: number;
  width: number;
  room: number;
  /** How many cards a line has; two lines without it. */
  line: number | null;
  /** Between two lines. */
  down: number;
}

const TOP = 141;
const PLACES: Record<Rarity, GroupPlace> = {
  3: { left: 32, top: TOP, width: 150, room: 198, line: 9, down: 0 },
  2: { left: 32, top: TOP, width: 150, room: 516, line: 9, down: 0 },
  1: { left: 764, top: TOP, width: 70.7, room: 484, line: null, down: 105.3 },
  0: { left: 32, top: 447, width: 52, room: 1216, line: 99, down: 0 },
};
/** The scarce ones, when the scarcest are beside them. */
const BESIDE: GroupPlace = { ...PLACES[SCARCE], left: 270, room: 278 };

interface HaulGroupProps {
  rarity: Rarity;
  cards: readonly ShownCard[];
  beside: boolean;
}

function HaulBox({ rarity, cards, beside }: HaulGroupProps) {
  const total = cards.reduce((sum, { count }) => sum + count, 0);
  const text = useShopText("result.group", {
    rarity: useShopText(`rarity.${rarity}`),
    count: total,
  });
  const distinct = useShopText("result.distinct", { count: cards.length });
  return (
    <MarketBox look={`haul-group of-${rarity} ${beside ? "beside" : ""}`}>
      <RarityIcon rarity={rarity} />
      <span className="market-body">{text}</span>
      {total > cards.length && <span className="market-small lab">{distinct}</span>}
    </MarketBox>
  );
}

function HaulCards({ rarity, cards, beside }: HaulGroupProps) {
  const place = beside ? BESIDE : PLACES[rarity];
  const line = place.line ?? Math.max(SHORTEST_ROW, Math.ceil(cards.length / 2));
  const across = Math.min(
    place.width * PITCH,
    (place.room - place.width) / Math.max(1, Math.min(cards.length, line) - 1),
  );
  const cursor = useNumber("card.cursor");
  const last = useNumber("card.count") - 1;
  const box = useFlag("result.box");
  const boxText = useShopText("tag.box");
  return (
    <>
      {cards.map((card, at) => {
        const left = place.left + (at % line) * across;
        const top = place.top + Math.floor(at / line) * place.down;
        const focused = card.slot === cursor;
        return (
          <MarketCard
            key={card.slot}
            card={card}
            left={left}
            top={top}
            width={place.width}
            rim={rarity >= SCARCE ? rarity : undefined}
            focused={focused}
            layer={focused ? 3 : 1}
          />
        );
      })}
      {box &&
        cards
          .filter(({ slot }) => slot === last)
          .map(({ slot }) => (
            <CardLabel
              key={slot}
              left={place.left + (cards.length - 1) * across}
              top={place.top + place.width * CARD_SHAPE + 6}
              width={place.width}
              look="of-box"
              of={slot}
            >
              {boxText}
            </CardLabel>
          ))}
    </>
  );
}

/** The cards of several packs, the ones of a rarity together. */
export function Haul() {
  const cards = useShownCards();
  const deck = useDeckHint(cards);
  const groups = RARITIES.map((rarity) => cards.filter((card) => card.rarity === rarity));
  const shown = RARITIES.filter((rarity) => groups[rarity]!.length > 0).map((rarity) => ({
    rarity,
    cards: groups[rarity]!,
    beside: rarity === SCARCE && groups[SCARCEST]!.length > 0,
  }));
  const pack = usePackName(useChosenPack().id);
  const count = useNumber("result.packs");
  const spares = useNumber("result.spares");
  const worth = useShopText(spares > 0 ? "result.worth" : "", {
    points: useNumber("result.spare_points"),
    bits: useNumber("result.spare_bits"),
  });
  const whole = useShopText("result.whole", {
    owned: useNumber("album.owned"),
    total: useNumber("album.total"),
  });
  const title = useFlag("result.box") ? "box_title" : "packs_title";
  return (
    <>
      <ViewPanel>
        {shown.map((group) => (
          <HaulBox key={group.rarity} {...group} />
        ))}
        <Progress
          left={useShopText("result.spares", { count: spares })}
          middle={worth}
          right={whole}
          rooms={[380, 420]}
        />
        <MarketHead
          title={useShopText(title, { pack, count })}
          text={useShopText("result.cards", {
            count: useNumber("result.cards"),
            new: useNumber("result.new"),
          })}
        />
        <Hints
          hints={[
            { step: "nav_left", text: "choose", other: "nav_right" },
            { step: "card_look", text: "look" },
            deck,
            { step: "confirm", text: "next" },
            { step: "cancel", text: "shop" },
          ]}
        />
      </ViewPanel>
      {shown.map((group) => (
        <HaulCards key={group.rarity} {...group} />
      ))}
    </>
  );
}
