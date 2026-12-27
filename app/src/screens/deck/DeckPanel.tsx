import deckBars from "../../assets/deck_bars.png";
import { useText, useTexts } from "../../contract/text";
import { FitText } from "../../parts/FitText";
import { RowText, rowShare } from "../../parts/RowText";
import { Cut, type Rect } from "../../parts/Sprite";
import {
  LEVELS,
  press,
  TYPES,
  useDeckName,
  useDeckPlaces,
  useDeckText,
  useNameOf,
  useNumber,
  useWord,
} from "./deck";
import { type DeckCard, useDeckCards } from "./deck-cards";
import { stackId } from "./motion/builder";
import { CARD_SHAPE, PlacedCard } from "./PlacedCard";

const SMALL = 15;
const BODY = 18;
const STACKS = 30;
/** Where the cards stand; a kind's title is over its first row. */
const AREA = { left: 18, right: 538, top: 58, title: 24, between: 9, under: 14 };
const WIDE = AREA.right - AREA.left;
const ROOM = { use: 84, count: 110, kind: 440, level: 114, types: 368 };
const PILL_ROOM = 60;

/** tools/art/make_icons.py draws them: a deck that lacks cards, and one that is ready. */
const BARS = { src: deckBars, width: 64, height: 8 };
const BAR_OF: Readonly<Record<"open" | "ready", Rect>> = {
  open: [1, 1, 62, 2],
  ready: [1, 5, 62, 2],
};

function Head({ ready }: { ready: boolean }) {
  const cursor = useNumber("deck.cursor");
  const inUse = cursor === useNumber("deck.in_use");
  const total = useNumber("total");
  const size = useNumber("size");
  const name = useDeckName(cursor);
  const use = useDeckText("in_use");
  const count = useDeckText("count", { count: total, size });
  const share = Math.min(1, total / Math.max(1, size));
  return (
    <>
      <div className="deck-name market-title">{name}</div>
      {inUse && (
        <div className="deck-in-use">
          <FitText text={use} room={ROOM.use} size={SMALL} held="center" />
        </div>
      )}
      <div className="deck-total market-body">
        <FitText text={count} room={ROOM.count} size={BODY} held="right" />
      </div>
      <div className="deck-bar">
        {share > 0 && (
          <div className="deck-fill" style={{ width: `${share * 100}%` }}>
            <Cut of={BARS} rect={BAR_OF[ready ? "ready" : "open"]} look="fade" />
          </div>
        )}
      </div>
    </>
  );
}

function KindTitle({ text, count, top }: { text: string; count: number; top: number }) {
  return (
    <div className="kind-title" style={{ top }}>
      <div className="gold">
        <FitText text={text} room={ROOM.kind} size={SMALL} />
      </div>
      <div className="mut">{count}</div>
    </div>
  );
}

interface PileProps {
  cards: readonly DeckCard[];
  top: number;
  across: number;
  columns: number;
}

function Piles({ cards, top, across, columns }: PileProps) {
  const here = useWord("area") === "deck";
  const cursor = useNumber("stack.cursor");
  const width = across - AREA.between;
  return cards.map((card, place) => {
    const chosen = here && card.slot === cursor;
    return (
      <PlacedCard
        key={card.slot}
        card={card}
        moves={stackId(card.slot)}
        left={AREA.left + (place % columns) * across}
        top={top + Math.floor(place / columns) * (width * CARD_SHAPE + AREA.under)}
        width={width}
        pile={card.copies}
        focused={chosen}
        pill={{ text: `×${card.copies}`, lit: chosen, room: PILL_ROOM }}
        onChoose={() => press(`stack:${card.slot}`)}
      />
    );
  });
}

/** The creatures, and under them the other cards. */
function Stacks() {
  const total = Math.min(useNumber("stack.count"), STACKS);
  const first = Math.min(useNumber("stack.creatures"), total);
  const columns = Math.max(1, useNumber("stack.columns"));
  const cards = useDeckCards("stack", total);
  const creatures = useNumber("creatures");
  const support = useNumber("support");
  const words = { creatures: useDeckText("creatures"), support: useDeckText("support") };
  const across = (WIDE + AREA.between) / columns;
  const down = (across - AREA.between) * CARD_SHAPE + AREA.under;
  const row = { across, columns };
  const under = first > 0 ? AREA.top + AREA.title + Math.ceil(first / columns) * down : AREA.top;
  return (
    <>
      {creatures > 0 && <KindTitle text={words.creatures} count={creatures} top={AREA.top} />}
      <Piles cards={cards.slice(0, first)} top={AREA.top + AREA.title} {...row} />
      {support > 0 && <KindTitle text={words.support} count={support} top={under} />}
      <Piles cards={cards.slice(first)} top={under + AREA.title} {...row} />
    </>
  );
}

/** How many cards of each level and of each type. */
function Sums() {
  const levels = useDeckPlaces("level.<n>");
  const types = useDeckPlaces("type.<n>");
  const levelNames = useTexts(LEVELS.map((level) => `card_duel.level.${level}`));
  const typeNames = useTexts(TYPES.map((type) => `card_duel.specialty.${type}`));
  const words = typeNames.map((name, type) => `${name} ${types.number(`${type}`)}`);
  const share = rowShare(words, SMALL, ROOM.types);
  return (
    <>
      <div className="level-sums">
        {LEVELS.map((level, place) => (
          <div
            key={level}
            className={`sum-tile of-level ${levels.number(`${level}`) === 0 ? "off" : ""}`}
          >
            <div className="mut">
              <FitText
                text={levelNames[place] ?? ""}
                room={ROOM.level}
                size={SMALL}
                held="center"
              />
            </div>
            <div className="market-body">{levels.number(`${level}`)}</div>
          </div>
        ))}
      </div>
      <div className="type-sums">
        {words.map((word, type) => (
          <div
            key={type}
            className={`sum-tile of-type ${types.number(`${type}`) === 0 ? "off" : ""}`}
          >
            <div className={`type-dot dot-${type}`} />
            <RowText text={word} size={SMALL} share={share} />
          </div>
        ))}
      </div>
    </>
  );
}

/** What keeps the deck from a duel, or that nothing does. */
function Fault({ fault }: { fault: string }) {
  const card = useNameOf(useNumber("fault.card"));
  const text = useDeckText(fault === "" ? "ready" : `fault.${fault}`, {
    count: useNumber("fault.count"),
    card,
  });
  const old = useDeckText("old");
  const inUse = useNumber("deck.cursor") === useNumber("deck.in_use");
  return (
    <>
      <div className={`deck-fault market-body ${fault === "" ? "ready" : ""}`}>
        <FitText text={text} room={WIDE} size={BODY} />
      </div>
      {fault !== "" && inUse && (
        <div className="deck-old soft">
          <FitText text={old} room={WIDE} size={SMALL} />
        </div>
      )}
    </>
  );
}

/** The deck with every card whole, its copies in piles, and what it adds up to and lacks. */
export function DeckPanel() {
  const fault = useWord("fault");
  return (
    <div className="market-box deck-panel">
      <Head ready={fault === ""} />
      <Stacks />
      <div className="deck-rule" />
      <Sums />
      <Fault fault={fault} />
    </div>
  );
}
