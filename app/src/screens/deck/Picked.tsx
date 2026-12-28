import { useText } from "../../contract/text";
import { useCardText, useCrossText } from "../../parts/cards/card-texts";
import { FitText } from "../../parts/FitText";
import { sizeFor } from "../../parts/text-lines";
import { textWidth } from "../../parts/text-width";
import { Piece, SIGNS } from "../duel/TableParts";
import { press, useDeckPlaces, useDeckText, useFlag, useNameOf, useNumber } from "./deck";
import { type DeckCard, useDeckCards, usePickedCard } from "./deck-cards";
import { CHOSEN, pairId } from "./motion/builder";
import { PlacedCard } from "./PlacedCard";
import { BODY, SMALL } from "../market/letters";

const CARD = { left: 14, top: 11, width: 100 };
const ROOM = { name: 260, kind: 250, facts: 250, cross: 284 };

/** The cards that go well with it stand to the right, and the text takes what they leave. */
const PAIRS = { most: 3, left: 424, top: 28, width: 72, across: 86, title: 246 };
const REASON = { left: -5, top: 99, room: 82 };
const pairsShift = (count: number): number =>
  count > 0 ? Math.min(PAIRS.most - count, 1) * PAIRS.across : 0;

const TEXT = { width: 284, alone: 528, foot: 155, line: 1.15 };
/** Where the text starts: under the cross attack, under the attacks, or right under the name. */
const TEXT_TOP = { crossed: 109, creature: 92, words: 50 };

const FACT_GAPS = { value: 5, fact: 12 };

/** Its health, what it costs to evolve and what it is worth, squeezed together. */
function Facts({ card }: { card: DeckCard }) {
  const cost = useText("card_duel.points", { value: card.cost });
  const points = useText("card_duel.points", { value: card.points });
  const facts = [
    { name: useText("card_duel.hp_word"), value: `${card.hp}` },
    { name: useText("card_duel.fact.cost"), value: cost },
    { name: useText("card_duel.fact.worth"), value: points },
  ];
  const gaps = facts.length * (FACT_GAPS.value + FACT_GAPS.fact) - FACT_GAPS.fact;
  const letters = facts.reduce(
    (sum, { name, value }) => sum + textWidth(name + value, SMALL.face),
    0,
  );
  const squeeze = Math.min(1, ROOM.facts / (letters * SMALL.size + gaps));
  return (
    <div
      className="picked-facts"
      style={{ transform: `scale(${squeeze}, 1)`, transformOrigin: "left center" }}
    >
      {facts.map(({ name, value }, at) => (
        <div key={at} className="picked-fact">
          <span className="mut">{name}</span>
          <span className="picked-value">{value}</span>
        </div>
      ))}
    </div>
  );
}

function Attacks({ card }: { card: DeckCard }) {
  return (
    <div className="picked-attacks market-body">
      {card.attacks.map((damage, slot) => (
        <div key={slot} className="picked-attack">
          <Piece rect={SIGNS[slot]!} look="picked-sign" />
          <span>{damage}</span>
        </div>
      ))}
    </div>
  );
}

/** What it does, before it what the player lacks of it. */
function usePickedText(card: DeckCard): string {
  const own = useCardText("card_text", card.known ? card.id : -1);
  const effect = useText(card.kind === "evolve" ? `card_duel.effect.${card.effect}` : "");
  const unknown = useDeckText("unknown");
  const lacking = useDeckText("lacking", { count: card.missing });
  if (!card.known) return unknown;
  const text = own || effect;
  return card.missing > 0 ? `${lacking}. ${text}` : text;
}

function PickedText({ card, crossed, pairs }: { card: DeckCard; crossed: boolean; pairs: number }) {
  const text = usePickedText(card);
  const creature = card.known && card.kind === "creature";
  const top = creature ? (crossed ? TEXT_TOP.crossed : TEXT_TOP.creature) : TEXT_TOP.words;
  const width = pairs > 0 ? TEXT.width + pairsShift(pairs) : TEXT.alone;
  const size = sizeFor(text, { width, height: TEXT.foot - top, line: TEXT.line, ...SMALL });
  return (
    <div className="picked-text soft" style={{ top, width, fontSize: size }}>
      {text}
    </div>
  );
}

function useKindText(card: DeckCard, creature: boolean): string {
  const type = useText(creature ? `card_duel.specialty.${card.specialty}` : "");
  const level = useText(creature ? `card_duel.level.${card.level}` : "");
  const kind = useText(card.known && !creature ? `card_duel.kind.${card.kind}` : "");
  return creature ? `${type} · ${level}` : kind;
}

function PickedFacts({ card, pairs }: { card: DeckCard; pairs: number }) {
  const creature = card.known && card.kind === "creature";
  const cross = useCrossText(creature ? card.cross : 0);
  const kind = useKindText(card, creature);
  return (
    <>
      <div className="picked-name market-title">
        <FitText text={useNameOf(card.id)} room={ROOM.name} {...BODY} />
      </div>
      <div className={`picked-kind ${creature ? `type-${card.specialty}` : ""}`}>
        <FitText text={kind} room={ROOM.kind} {...SMALL} />
      </div>
      {creature && <Facts card={card} />}
      {creature && <Attacks card={card} />}
      {cross !== "" && (
        <div className="picked-cross lab">
          <FitText text={cross} room={ROOM.cross} {...SMALL} />
        </div>
      )}
      <PickedText card={card} crossed={cross !== ""} pairs={pairs} />
    </>
  );
}

function Pair({ card, left }: { card: DeckCard; left: number }) {
  const reason = useDeckPlaces("pair.<n>.reason").text(`${card.slot}`);
  const text = useDeckText(reason === "" ? "" : `reason.${reason}`);
  return (
    <>
      <PlacedCard
        card={card}
        moves={pairId(card.slot)}
        left={left}
        top={PAIRS.top}
        width={PAIRS.width}
        onChoose={() => press(`pair:${card.slot}`)}
      />
      <div
        className="pair-reason"
        style={{ left: left + REASON.left, top: PAIRS.top + REASON.top, width: REASON.room }}
      >
        <FitText text={text} room={REASON.room} {...SMALL} held="center" />
      </div>
    </>
  );
}

function Pairs({ count }: { count: number }) {
  const cards = useDeckCards("pair", count);
  const title = useDeckText("pairs");
  const shift = pairsShift(count);
  return (
    <>
      <div className="pairs-title gold" style={{ left: PAIRS.left + shift }}>
        <FitText text={title} room={PAIRS.title - shift} {...SMALL} />
      </div>
      {cards.map((card) => (
        <Pair key={card.slot} card={card} left={PAIRS.left + shift + card.slot * PAIRS.across} />
      ))}
    </>
  );
}

/** The card under the cursor, what it does and the ones that go well with it. */
export function Picked() {
  const any = useFlag("picked");
  const card = usePickedCard();
  const pairs = Math.min(useNumber("pair.count"), PAIRS.most);
  return (
    <div className="market-box deck-picked">
      {any && <PlacedCard card={card} moves={CHOSEN} {...CARD} />}
      {any && <PickedFacts card={card} pairs={pairs} />}
      {any && pairs > 0 && <Pairs count={pairs} />}
    </div>
  );
}
