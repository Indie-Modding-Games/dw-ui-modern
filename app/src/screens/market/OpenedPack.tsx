import { useBuyHint } from "./Amounts";
import { useBestCount, useScarceText } from "./luck";
import { spaced, useChosenPack, useFlag, useMarketPlaces, useNumber } from "./market";
import { CardLabel, type LabelLook, MarketCard } from "./MarketCard";
import { MarketHead } from "./MarketFrame";
import { shinyLabel } from "./motion/shop";
import { Hints, useFamilyName, usePackName, useShopText } from "./MarketParts";
import { Progress } from "./Progress";
import { ViewPanel } from "./ViewPanel";
import { type ShownCard, useDeckHint, useShownCards } from "./shown-cards";

const CARD_SHAPE = 1.36;
const CENTRE = 640;
/** In a full row the last card, the best one, is larger. */
const FULL_ROW = 5;
const ROW = { width: 184, top: 172, across: 197.3, moved: 109.3 };
const LARGE = { width: 260, left: 841.3, top: 100 };

function useLabel(card: ShownCard): [look: LabelLook, text: string] {
  const spare = card.copies > useNumber("keep") && card.kind !== "classic";
  const fresh = useShopText("tag.new");
  const spareText = useShopText("tag.spare");
  const have = useShopText("have", { count: card.copies });
  if (card.isNew) return ["new", fresh];
  return spare ? ["spare", spareText] : ["have", have];
}

function OpenedCard({ card, count }: { card: ShownCard; count: number }) {
  const large = count === FULL_ROW && card.slot === count - 1;
  const { width, top } = large ? LARGE : ROW;
  const first = CENTRE - (count * ROW.across) / 2 - (count === FULL_ROW ? ROW.moved : 0);
  const left = large ? LARGE.left : first + card.slot * ROW.across;
  const [look, text] = useLabel(card);
  const shiny = useShopText("tag.shiny");
  const focused = useNumber("card.cursor") === card.slot;
  return (
    <>
      <MarketCard
        card={card}
        left={left}
        top={top}
        width={width}
        rim={large ? card.rarity : undefined}
        focused={focused}
      />
      <CardLabel
        left={left}
        top={top + width * CARD_SHAPE + 12}
        width={width}
        look={look}
        of={card.slot}
      >
        {text}
      </CardLabel>
      {card.shiny && (
        <CardLabel left={left} top={top - 34} width={width} look="have" of={shinyLabel(card.slot)}>
          {shiny}
        </CardLabel>
      )}
    </>
  );
}

/** The cards one pack gave. */
export function OpenedPack() {
  const cards = useShownCards();
  const deck = useDeckHint(cards);
  const pack = useChosenPack().id;
  const family = useFamilyName(pack);
  const name = usePackName(pack);
  const came = useShopText("result.cards", {
    count: useNumber("result.cards"),
    new: useNumber("result.new"),
  });
  const lucky = useNumber("luck.ss_at") > 0;
  const price = useMarketPlaces("amount.<n>.price").number("0");
  const sure = useShopText(useFlag("luck.featured_sure") ? "luck.sure" : "luck.open");
  const another = useBuyHint({
    step: "confirm",
    text: "another",
    values: { price: spaced(price) },
  });
  return (
    <>
      {cards.map((card) => (
        <OpenedCard key={card.slot} card={card} count={cards.length} />
      ))}
      <ViewPanel>
        <Progress
          left={useScarceText()}
          middle={useBestCount()}
          right={lucky ? sure : ""}
          rooms={[360, 480]}
          lucky={lucky}
        />
        <MarketHead title={family} text={`${name} · ${came}`} />
        <Hints
          hints={[
            { step: "nav_left", text: "choose", other: "nav_right" },
            another,
            { step: "card_look", text: "look" },
            deck,
            { step: "cancel", text: "shop" },
          ]}
        />
      </ViewPanel>
    </>
  );
}
