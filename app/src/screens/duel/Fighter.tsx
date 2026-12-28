import { useText } from "../../contract/text";
import { EMPTY_PLACE, frameOf } from "../../parts/cards/card-sheet";
import { useAttackName, useCrossText } from "../../parts/cards/card-texts";
import { DuelCard } from "../../parts/cards/DuelCard";
import { FittedName } from "../../parts/cards/FittedName";
import { useHeld } from "../../parts/motion/held";
import { Leaving } from "../../parts/motion/Leaving";
import { useStill } from "../../parts/motion/still";
import { OutlinedText } from "../../parts/OutlinedText";
import { countTo, SIDE, useDuelPlaces, useNumber, useWord, type Who } from "./duel";
import { pressing } from "./press";
import { type DuelCardFace, useCards } from "./duel-cards";
import { LIFE_WIDTH, MOST_BELOW } from "./motion/battle";
import { table } from "./motion/table";
import { attacksOf } from "./motion/table-motion";
import { Piece, PILLS, PILLS_LIT, TableKey, Word } from "./TableParts";

export const FIGHTER_WIDTH = 164;
const SUPPORT_WIDTH = 86;
const LOW_LIFE = 0.5;
const LAST_LIFE = 0.25;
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
  const shownHp = useHeld<number>(table.held, `${who}-hp`);
  const shown = [
    useHeld<number>(table.held, `${who}-attack-0-value`),
    useHeld<number>(table.held, `${who}-attack-1-value`),
    useHeld<number>(table.held, `${who}-attack-2-value`),
  ];
  if (!card) return null;
  const values = ATTACKS.map((slot) => shown[slot] ?? attacks.number(`${at}.${slot}`));
  return { ...card, hp: shownHp ?? hp, attacks: values };
}

function LifeBar({ who }: { who: Who }) {
  const at = `${SIDE[who]}`;
  const full = Math.max(1, useDuelPlaces("side.<n>.hp_full").number(at));
  const left = Math.min(1, useDuelPlaces("side.<n>.hp").number(at) / full);
  const before = Math.min(1, left + useDuelPlaces("side.<n>.hp_lost").number(at) / full);
  const look = left <= LAST_LIFE ? "last" : left <= LOW_LIFE ? "low" : "";
  return (
    <div className="fighter-life" ref={table.poses.ref(`${who}-life`)}>
      <div
        className="life-before"
        ref={table.poses.ref(`${who}-life-before`)}
        style={{ width: LIFE_WIDTH * before }}
      />
      <div
        className={`life-now ${look}`}
        ref={table.poses.ref(`${who}-life-now`)}
        style={{ width: LIFE_WIDTH * left }}
      />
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
  const back = useDuelPlaces("side.<n>.back").text(at);
  const strikes = useWord("note.kind") === "strike";
  const striking = useWord("note.side") === who && strikes;
  const goesFirst = useDuelPlaces("side.<n>.first").number(at) === 1;
  const battle = useWord("stage") === "battle";
  const still = useStill();
  return (
    <div
      className={`table-fighter ${who}`}
      ref={table.poses.ref(`${who}-fighter`)}
      onClick={pressing(`look:active:${at}`)}
    >
      <div className={`fighter-whole ${card && !still ? "at-rest" : ""}`}>
        {card &&
          countTo(Math.min(MOST_BELOW, below))
            .reverse()
            .map((place) => (
              <div
                key={place}
                className={`fighter-below below-${place}`}
                ref={table.poses.ref(`${who}-below-${place}`)}
              >
                <Piece rect={frameOf(null)} look="below-frame" />
              </div>
            ))}
        {card && (
          <DuelCard
            card={card}
            left={0}
            top={0}
            width={FIGHTER_WIDTH}
            look="on-field"
            glow={striking ? "chosen" : "shadow"}
            moved={{ mover: table, id: `${who}-active`, back }}
          />
        )}
        {card ? <LifeBar who={who} /> : <EmptyPlace who={who} />}
        {card && battle && goesFirst && (
          <div className="fighter-first" ref={table.poses.ref(`${who}-first`)}>
            <Word text="card_duel.first" />
          </div>
        )}
      </div>
    </div>
  );
}

/** What the last blow took from a side's creature. */
export function Damage({ who }: { who: Who }) {
  const lost = useDuelPlaces("side.<n>.hp_lost").number(`${SIDE[who]}`);
  if (lost <= 0) return null;
  return (
    <div className={`table-damage ${who}`} ref={table.poses.ref(`${who}-damage`)}>
      <OutlinedText text={`-${lost}`} line={DAMAGE_LINE} look="damage-number" />
    </div>
  );
}

export function SupportCard({ who }: { who: Who }) {
  const card = useCards("side.<n>.played")(SIDE[who]);
  const back = useDuelPlaces("side.<n>.back").text(`${SIDE[who]}`);
  if (!card) return null;
  return (
    <div
      className={`table-support ${who}`}
      ref={table.poses.ref(`${who}-support`)}
      onClick={pressing(`look:played:${SIDE[who]}`)}
    >
      <DuelCard
        card={card}
        left={0}
        top={0}
        width={SUPPORT_WIDTH}
        moved={{ mover: table, id: `${who}-played`, back }}
      />
      <div className="table-tag support-tag" ref={table.poses.ref(`${who}-support-tag`)}>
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
  /** The attack the side chose, -1 for none. */
  picked: number;
  /** The one under the cursor. */
  focused: number;
  /** How much a support gave its value or took from it. */
  change: number;
}

/** What it shows comes from above, so that the rows leave as they were. */
function AttackRow({ who, slot, card, choosing, picked, focused, change }: AttackRowProps) {
  const lit = focused === slot || (!choosing && picked === slot);
  const passed = !choosing && picked >= 0 && picked !== slot;
  const name = useAttackName(card.id, slot);
  const cross = useCrossText(slot === CROSS_SLOT ? card.cross : 0);
  return (
    <div
      className={`attack-row row-${slot} ${passed ? "passed" : ""}`}
      ref={table.poses.ref(`${who}-attack-${slot}`)}
      onClick={who === "you" ? pressing(`attack:${slot}`) : undefined}
    >
      <Piece rect={(lit ? PILLS_LIT : PILLS)[slot]!} look="attack-pill" />
      {choosing && <TableKey action={`battle_slot_${slot + 1}`} />}
      <FittedName name={name} room={NAME_ROOM} look="attack-name" />
      {cross !== "" && <div className="attack-cross">{cross}</div>}
      <div className={`attack-value ${change > 0 ? "up" : change < 0 ? "down" : ""}`}>
        {card.attacks[slot]}
      </div>
    </div>
  );
}

/** The three attacks of a side's creature, in the battle. */
export function Attacks({ who }: { who: Who }) {
  const side = SIDE[who];
  const card = useFighter(who);
  const battle = useWord("stage") === "battle";
  const choosing = useWord("button") === "attack" && who === "you";
  const choices = useDuelPlaces("side.<n>.choice");
  const changes = useDuelPlaces("side.<n>.attack.<n>.change");
  const slotOn = useNumber("spot.slot");
  const onAttack = useWord("spot") === "attack" && choosing;
  const picked = choices.has(`${side}`) ? choices.number(`${side}`) : -1;
  return (
    <Leaving mover={table} id={attacksOf(who)} on={card !== null && battle}>
      {card && (
        <div className={`table-attacks ${who}`}>
          {ATTACKS.map((slot) => (
            <AttackRow
              key={slot}
              who={who}
              slot={slot}
              card={card}
              choosing={choosing}
              picked={picked}
              focused={onAttack ? slotOn : -1}
              change={changes.number(`${side}.${slot}`)}
            />
          ))}
        </div>
      )}
    </Leaving>
  );
}
