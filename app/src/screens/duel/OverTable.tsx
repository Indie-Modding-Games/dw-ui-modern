import { useText } from "../../contract/text";
import {
  useAttackName,
  useCardName,
  useCardText,
  useCrossText,
} from "../../parts/cards/card-texts";
import { DuelCard } from "../../parts/cards/DuelCard";
import { FittedName } from "../../parts/cards/FittedName";
import { useSameControl } from "../../parts/Prompt";
import { countTo, pressing, useNumber, useWord } from "./duel";
import { type DuelCardFace, useCards } from "./duel-cards";
import { Piece, SIGNS, TableKey, Word } from "./TableParts";

const DECK_CARDS = 30;
const DECK = { columns: 10, left: 60, top: 76, across: 117.5, down: 170, width: 104 };

/** The player's deck, card by card. */
export function DeckView() {
  const cardAt = useCards("deck.<n>");
  const cursor = useNumber("cursor");
  const cards = countTo(DECK_CARDS).map(cardAt);
  const count = useText("card_duel.deck.count", { value: cards.filter(Boolean).length });
  return (
    <div className="table-part">
      <div className="deck-heading">
        <Word text="card_duel.deck.title" />
        <span className="deck-count">{count}</span>
      </div>
      {cards.map(
        (card, at) =>
          card && (
            <DuelCard
              key={at}
              card={card}
              left={DECK.left + (at % DECK.columns) * DECK.across}
              top={DECK.top + Math.floor(at / DECK.columns) * DECK.down}
              width={DECK.width}
              glow={at === cursor ? "chosen" : "shadow"}
              onChoose={pressing(`card:${at}`)}
            />
          ),
      )}
    </div>
  );
}

const SHOWN_CARD = { left: 220, top: 153, width: 293.3 };
const TITLE_ROOM = { tight: 16, split: 21 };
const CROSS_NAME_ROOM = { tight: 14, split: 17 };
const FREE_NAME_ROOM = { tight: 40, split: 40 };
const ATTACKS = [0, 1, 2] as const;
const CROSS_SLOT = 2;

function Fact({ at, label, value }: { at: number; label: string; value: string | number }) {
  return (
    <div className={`card-fact fact-${at}`}>
      <Word text={label} look="fact-label" />
      <span className="fact-value">{value}</span>
    </div>
  );
}

function KnownAttack({ card, slot }: { card: DuelCardFace; slot: 0 | 1 | 2 }) {
  const cross = useCrossText(slot === CROSS_SLOT ? card.cross : 0);
  return (
    <div className="known-attack">
      <Piece rect={SIGNS[slot]!} look="attack-sign" />
      <FittedName
        name={useAttackName(card.id, slot)}
        room={cross === "" ? FREE_NAME_ROOM : CROSS_NAME_ROOM}
        look="attack-name"
      />
      <div className="known-cross">{cross}</div>
      <div className="attack-value">{card.attacks[slot]}</div>
    </div>
  );
}

function CreatureFacts({ card }: { card: DuelCardFace }) {
  const cost = useText("card_duel.points", { value: card.cost });
  const worth = useText("card_duel.points", { value: card.points });
  return (
    <>
      <Fact at={0} label="card_duel.hp_word" value={card.hp} />
      <Fact at={1} label="card_duel.fact.cost" value={cost} />
      <Fact at={2} label="card_duel.fact.worth" value={worth} />
      <div className="known-attacks">
        {ATTACKS.map((slot) => (
          <KnownAttack key={slot} card={card} slot={slot} />
        ))}
      </div>
    </>
  );
}

function CardWhat({ card }: { card: DuelCardFace }) {
  const kind = useText(`card_duel.kind.${card.kind}`);
  const specialty = useText(`card_duel.specialty.${card.specialty}`);
  const level = useText(`card_duel.level.${card.level}`);
  const creature = card.kind === "creature";
  return (
    <div className={`card-what ${creature ? `of-specialty-${card.specialty}` : ""}`}>
      {creature ? `${specialty} · ${level}` : kind}
    </div>
  );
}

function DetailKeys() {
  const count = useNumber("detail.count");
  const at = useNumber("detail.index") + 1;
  const stick = useSameControl("nav_left", "nav_right");
  return (
    <div className="detail-keys">
      {count > 1 && (
        <span className="detail-turn">
          <TableKey action="nav_left" />
          {!stick && <TableKey action="nav_right" />}
          <span>{`${at}/${count}`}</span>
        </span>
      )}
      <TableKey action="card_menu" />
      <span className="detail-close" onClick={pressing("cancel")}>
        {useText("card_duel.prompt.close")}
      </span>
    </div>
  );
}

/** A card up close, with all it does. */
export function CardDetail({ card }: { card: DuelCardFace }) {
  const creature = card.kind === "creature";
  const own = useCardText("card_text", card.id);
  const effect = useText(`card_duel.effect.${card.effect}`);
  const text = own === "" && card.kind === "evolve" ? effect : own;
  return (
    <div className="table-part">
      <DuelCard card={card} {...SHOWN_CARD} />
      <div className={`table-panel detail-panel ${creature ? "" : "no-attacks"}`}>
        <FittedName name={useCardName(card.id, "")} room={TITLE_ROOM} look="detail-name" />
        <CardWhat card={card} />
        {creature && <CreatureFacts card={card} />}
        {creature && text !== "" && <Word text="card_duel.option.support" look="detail-support" />}
        <div className="detail-text">{text}</div>
      </div>
      <DetailKeys />
    </div>
  );
}

interface AskedWords {
  text: string;
  yes: string;
  no: string;
}

const QUESTIONS: Readonly<Record<string, AskedWords>> = {
  leave: {
    text: "card_duel.leave.question",
    yes: "card_duel.leave.yes",
    no: "card_duel.leave.no",
  },
  end: {
    text: "card_duel.question.end",
    yes: "card_duel.question.end_yes",
    no: "card_duel.leave.no",
  },
  redraw: {
    text: "card_duel.ask.redraw",
    yes: "card_duel.option.redraw",
    no: "card_duel.option.keep",
  },
};

interface ChoiceProps {
  text: string;
  look: string;
  focused: boolean;
  action: string;
}

function Choice({ text, look, focused, action }: ChoiceProps) {
  return (
    <div className={`table-choice ${look} ${focused ? "focused" : ""}`} onClick={pressing(action)}>
      {useText(text)}
    </div>
  );
}

export function Question({ name }: { name: string }) {
  const yes = useNumber("ask.yes") === 1;
  const words = QUESTIONS[name];
  if (!words) return null;
  return (
    <div className="table-panel table-question">
      <Word text={words.text} look="question-text" />
      <Choice text={words.yes} look="answer-yes" focused={yes} action="yes" />
      <Choice text={words.no} look="answer-no" focused={!yes} action="no" />
    </div>
  );
}

const MENU = ["card_duel.leave.no", "card_duel.menu.cards", "card_duel.leave.yes"];

export function DuelMenu({ cursor }: { cursor: number }) {
  return (
    <div className="table-panel table-menu">
      <Word text="card_duel.title" look="menu-heading" />
      {MENU.map((text, entry) => (
        <Choice
          key={text}
          text={text}
          look="menu-choice"
          focused={entry === cursor}
          action={`entry:${entry}`}
        />
      ))}
    </div>
  );
}

export function DuelEnd() {
  const result = useWord("result");
  return (
    <div className="table-panel table-end" onClick={pressing("confirm")}>
      <Word text={`card_duel.result.${result}`} look="end-result" />
      <Word text="card_duel.result.hint" look="end-hint" />
    </div>
  );
}
