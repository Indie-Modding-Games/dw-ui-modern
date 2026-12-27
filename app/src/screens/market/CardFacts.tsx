import type { ReactNode } from "react";
import { useText } from "../../contract/text";
import {
  useAttackName,
  useCardName,
  useCardText,
  useCrossText,
} from "../../parts/cards/card-texts";
import { spaced, useFlag, useNumber, useWord } from "./market";
import { MarketCard } from "./MarketCard";
import { MarketHead } from "./MarketFrame";
import {
  type Hint,
  Hints,
  MarketBox,
  MarketIcon,
  RarityIcon,
  SetSign,
  usePackName,
  useShopText,
} from "./MarketParts";
import { type ShownCard, useShownCards } from "./shown-cards";
import { ViewPanel } from "./ViewPanel";

const CARD = { left: 220, top: 100, width: 340 };
const ATTACKS = [0, 1, 2] as const;
const LIST = " · ";

function Attack({ card, slot }: { card: ShownCard; slot: 0 | 1 | 2 }) {
  return (
    <div className="fact-row attack market-small">
      <span className="fact-name">{useAttackName(card.id, slot)}</span>
      <span className="market-body">{card.attacks[slot]}</span>
    </div>
  );
}

/** What the card is: a creature's kind, level and health. */
function useKindText(card: ShownCard): string {
  const specialty = useText(`card_duel.specialty.${card.specialty}`);
  const level = useText(`card_duel.level.${card.level}`);
  const word = useText("card_duel.hp_word");
  const kind = useText(`card_duel.kind.${card.kind}`);
  const classic = useShopText("pack.classic");
  if (card.kind === "creature") return [specialty, level, `${card.hp} ${word}`].join(LIST);
  return card.kind === "classic" ? classic : kind;
}

function Fact({ icon, name, value }: { icon: ReactNode; name: string; value: ReactNode }) {
  return (
    <div className="fact-row owned market-small">
      {icon}
      <span className="fact-name">{name}</span>
      {value}
    </div>
  );
}

function ShinyFact({ shiny }: { shiny: boolean }) {
  const oneIn = useNumber("shiny_one_in");
  const answer = useText(shiny ? "common.yes" : "common.no");
  const chance = useShopText("has.shiny", { count: oneIn });
  return (
    <Fact
      icon={<MarketIcon name="shine" />}
      name={useShopText("tag.shiny")}
      value={
        <span className={shiny ? "gold" : "mut"}>{shiny || oneIn === 0 ? answer : chance}</span>
      }
    />
  );
}

/** The set the card is of, the copies the player has and whether one is shiny. */
function Owned({ card }: { card: ShownCard }) {
  const set = useWord("look.set");
  const setName = usePackName(set);
  const setTitle = useShopText(set === "" ? "" : `set.${set}`);
  const place = useShopText("owned", {
    owned: useNumber("look.place"),
    total: useNumber("look.total"),
  });
  const copies = useShopText(card.copies > 0 ? "have" : "have_none", { count: card.copies });
  return (
    <div className="facts-owned">
      {set !== "" && (
        <Fact
          icon={<SetSign set={set} />}
          name={`${setName}${LIST}${setTitle}`}
          value={<span>{place}</span>}
        />
      )}
      <Fact
        icon={<RarityIcon rarity={card.rarity} />}
        name={useShopText(`rarity.${card.rarity}`)}
        value={<span>{copies}</span>}
      />
      {set !== "" && <ShinyFact shiny={card.shiny} />}
    </div>
  );
}

function Facts({ card }: { card: ShownCard }) {
  const creature = card.kind === "creature";
  const name = useCardName(card.id, card.original);
  const kind = useKindText(card);
  const cross = useCrossText(creature ? card.cross : 0);
  const text = useCardText("card_text", card.id);
  return (
    <MarketBox look={`card-facts ${text === "" ? "brief" : ""}`}>
      <div className="market-title">{name}</div>
      <div className="facts-kind market-small soft">{kind}</div>
      {creature && ATTACKS.map((slot) => <Attack key={slot} card={card} slot={slot} />)}
      <div className="facts-cross market-small lab">{cross}</div>
      <div className={`facts-text market-small soft ${creature ? "" : "wordy"}`}>{text}</div>
      <Owned card={card} />
    </MarketBox>
  );
}

function useCardHead(): [title: string, text: string] {
  const exchange = useFlag("exchange");
  const cost = useNumber("look.points");
  const count = useNumber("album.choices");
  const title = useShopText(exchange ? "exchange.title" : "album.title");
  const points = useShopText("exchange.cost", {
    points: spaced(cost),
    count: spaced(useNumber("points")),
  });
  const fixed = useShopText("exchange.fixed");
  const choices = useShopText(count > 0 ? "album.choices" : "", { count });
  if (exchange) return [title, cost > 0 ? points : fixed];
  return [title, choices];
}

function useCardHints(card: ShownCard): (Hint | null)[] {
  const choices = useNumber("album.choices");
  const cost = useNumber("look.points");
  const exchange = useFlag("exchange") && cost > 0;
  return [
    { step: "nav_left", text: "card", other: "nav_right" },
    exchange ? { step: "confirm", text: "exchange", values: { points: spaced(cost) } } : null,
    choices > 0 && !card.shiny && card.id >= 0 ? { step: "card_redraw", text: "shiny" } : null,
    { step: "cancel", text: "back" },
  ];
}

function CloseCard({ card }: { card: ShownCard }) {
  const [title, text] = useCardHead();
  return (
    <>
      <ViewPanel>
        <Facts card={card} />
        <MarketHead title={title} text={text} />
        <Hints hints={useCardHints(card)} />
      </ViewPanel>
      <MarketCard card={card} {...CARD} rim={card.rarity} />
    </>
  );
}

/** One card up close. */
export function CardFacts() {
  const [card] = useShownCards();
  return card ? <CloseCard card={card} /> : null;
}
