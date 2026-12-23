import { useText } from "../../contract/text";
import { EMPTY_PLACE, frameOf } from "../../parts/cards/card-sheet";
import { useAttackName, useCrossText } from "../../parts/cards/card-texts";
import { DuelCard } from "../../parts/cards/DuelCard";
import { FittedName } from "../../parts/cards/FittedName";
import { OutlinedText } from "../../parts/OutlinedText";
import { countTo, pressing, SIDE, useDuelPlaces, useNumber, useWord, type Who } from "./duel";
import { type DuelCardFace, useCards } from "./duel-cards";
import { Piece, PILLS, PILLS_LIT, TableKey, Word } from "./TableParts";

const FIGHTER_WIDTH = 164;
const SUPPORT_WIDTH = 86;
const LIFE_WIDTH = 158.7;
const LOW_LIFE = 0.5;
const LAST_LIFE = 0.25;
/** Of the forms it had, at most these show under it. */
const MOST_BELOW = 2;
const ATTACKS = [0, 1, 2] as const;
const CROSS_SLOT = 2;
const NAME_ROOM = { tight: 11, split: 14 };
const EMPTY_LINE = 2;
const DAMAGE_LINE = 5;

/** The creature of a side, with the values it has now instead of its card's. */
function useFighter(who: Who): DuelCardFace | null {
  const at = SIDE[who];
  const card = useCards("side.<n>.active")(at);
  const hp = useDuelPlaces("side.<n>.hp").number(`${at}`);
  const attacks = useDuelPlaces("side.<n>.attack.<n>");
  return card && { ...card, hp, attacks: ATTACKS.map((slot) => attacks.number(`${at}.${slot}`)) };
}

function LifeBar({ who }: { who: Who }) {
  const at = `${SIDE[who]}`;
  const full = Math.max(1, useDuelPlaces("side.<n>.hp_full").number(at));
  const left = Math.min(1, useDuelPlaces("side.<n>.hp").number(at) / full);
  const before = Math.min(1, left + useDuelPlaces("side.<n>.hp_lost").number(at) / full);
  const look = left <= LAST_LIFE ? "last" : left <= LOW_LIFE ? "low" : "";
  return (
    <div className="fighter-life">
      {before > 0 && <div className="life-before" style={{ width: LIFE_WIDTH * before }} />}
      {left > 0 && <div className={`life-now ${look}`} style={{ width: LIFE_WIDTH * left }} />}
    </div>
  );
}

function EmptyPlace({ who }: { who: Who }) {
  const word = useText("card_duel.empty_slot");
  const preparing = useWord("stage") === "prepare";
  return (
    <div className="fighter-empty">
      <Piece rect={EMPTY_PLACE} look="empty-place" />
      {who === "you" && preparing && (
        <OutlinedText text={word} line={EMPTY_LINE} look="empty-word" />
      )}
    </div>
  );
}

export function Fighter({ who }: { who: Who }) {
  const at = `${SIDE[who]}`;
  const card = useFighter(who);
  const below = useDuelPlaces("side.<n>.below.count").number(at);
  const strikes = useWord("note.kind") === "strike";
  const striking = useWord("note.side") === who && strikes;
  const goesFirst = useDuelPlaces("side.<n>.first").number(at) === 1;
  const battle = useWord("stage") === "battle";
  return (
    <div className={`table-fighter ${who}`} onClick={pressing(`look:active:${at}`)}>
      {card &&
        countTo(Math.min(MOST_BELOW, below))
          .reverse()
          .map((place) => (
            <Piece key={place} rect={frameOf(null)} look={`fighter-below below-${place}`} />
          ))}
      {card && (
        <DuelCard
          card={card}
          left={0}
          top={0}
          width={FIGHTER_WIDTH}
          glow={striking ? "chosen" : "shadow"}
        />
      )}
      {card ? <LifeBar who={who} /> : <EmptyPlace who={who} />}
      {card && battle && goesFirst && (
        <div className="fighter-first">
          <Word text="card_duel.first" />
        </div>
      )}
    </div>
  );
}

/** What the last blow took from a side's creature. */
export function Damage({ who }: { who: Who }) {
  const lost = useDuelPlaces("side.<n>.hp_lost").number(`${SIDE[who]}`);
  if (lost <= 0) return null;
  return (
    <div className={`table-damage ${who}`}>
      <OutlinedText text={`-${lost}`} line={DAMAGE_LINE} look="damage-number" />
    </div>
  );
}

export function SupportCard({ who }: { who: Who }) {
  const card = useCards("side.<n>.played")(SIDE[who]);
  if (!card) return null;
  return (
    <div className={`table-support ${who}`} onClick={pressing(`look:played:${SIDE[who]}`)}>
      <DuelCard card={card} left={0} top={0} width={SUPPORT_WIDTH} />
      <div className="table-tag support-tag">
        <Word text="card_duel.option.support" />
      </div>
    </div>
  );
}

interface AttackRowProps {
  who: Who;
  slot: 0 | 1 | 2;
  card: DuelCardFace;
  choosing: boolean;
}

function AttackRow({ who, slot, card, choosing }: AttackRowProps) {
  const side = SIDE[who];
  const chosen = useDuelPlaces("side.<n>.choice");
  const picked = chosen.has(`${side}`) ? chosen.number(`${side}`) : -1;
  const spot = useWord("spot") === "attack";
  const focused = useNumber("spot.slot") === slot && spot && choosing;
  const lit = focused || (!choosing && picked === slot);
  const passed = !choosing && picked >= 0 && picked !== slot;
  const value = useDuelPlaces("side.<n>.attack.<n>").number(`${side}.${slot}`);
  const change = useDuelPlaces("side.<n>.attack.<n>.change").number(`${side}.${slot}`);
  const name = useAttackName(card.id, slot);
  const cross = useCrossText(slot === CROSS_SLOT ? card.cross : 0);
  return (
    <div
      className={`attack-row row-${slot} ${passed ? "passed" : ""}`}
      onClick={who === "you" ? pressing(`attack:${slot}`) : undefined}
    >
      <Piece rect={(lit ? PILLS_LIT : PILLS)[slot]!} look="attack-pill" />
      {choosing && <TableKey action={`battle_slot_${slot + 1}`} />}
      <FittedName name={name} room={NAME_ROOM} look="attack-name" />
      {cross !== "" && <div className="attack-cross">{cross}</div>}
      <div className={`attack-value ${change > 0 ? "up" : change < 0 ? "down" : ""}`}>{value}</div>
    </div>
  );
}

/** The three attacks of a side's creature, in the battle. */
export function Attacks({ who }: { who: Who }) {
  const card = useFighter(who);
  const battle = useWord("stage") === "battle";
  const choosing = useWord("button") === "attack" && who === "you";
  if (!card || !battle) return null;
  return (
    <div className={`table-attacks ${who}`}>
      {ATTACKS.map((slot) => (
        <AttackRow key={slot} who={who} slot={slot} card={card} choosing={choosing} />
      ))}
    </div>
  );
}
