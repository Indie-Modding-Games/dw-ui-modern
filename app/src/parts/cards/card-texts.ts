import { useText, useTexts } from "../../contract/text";

const ATTACKS = [0, 1, 2];
const SPECIALTIES = [0, 1, 2, 3, 4];
const ID_DIGITS = 4;
/** What the cards' texts have where there is none. */
const NONE = "None";

type CardTable =
  | "card_name"
  | "card_text"
  | "card_attack_0"
  | "card_attack_1"
  | "card_attack_2"
  | "deck_name"
  | "deck_owner";

/** The words the marks of a card's text stand for: "{attack:1}", "{specialty:3}". */
function useMarks(): Record<string, readonly string[]> {
  return {
    attack: useTexts(ATTACKS.map((slot) => `card_duel.attack.${slot}`)),
    specialty: useTexts(SPECIALTIES.map((value) => `card_duel.specialty.${value}`)),
  };
}

function plain(text: string, marks: Record<string, readonly string[]>): string {
  return text
    .replace(/[({](attack|specialty):(\d)[)}]/g, (_, mark, at) => marks[mark]?.[Number(at)] ?? "")
    .replace(/[({]br[)}]/g, " ")
    .replace(/\(\w+:[^)]*\)|\{\w+:[^}]*\}/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** A text of the card game, "" when it has none. */
export function useCardText(table: CardTable, id: number): string {
  const key = id < 0 ? "" : `duel_cards.${table}.${String(id).padStart(ID_DIGITS, "0")}`;
  const text = useText(key);
  const marks = useMarks();
  return text === key || text === NONE ? "" : plain(text, marks);
}

/** The name of a card; `original` is the key of the ones of the first game. */
export function useCardName(id: number, original: string): string {
  const name = useCardText("card_name", id);
  const own = useText(original);
  const numbered = useText("card_duel.card_number", { number: id });
  return (original === "" ? name : own) || numbered;
}

export function useAttackName(id: number, slot: 0 | 1 | 2): string {
  const name = useCardText(`card_attack_${slot}`, id);
  const plainName = useText(`card_duel.attack.${slot}`);
  return name || plainName;
}

const CROSS_WORDS: Record<number, string> = { 1: "first", 8: "crash", 9: "eat_up", 10: "void" };
const ZERO_CROSS = 2;
const COUNTER_CROSS = 5;
const TRIPLE_CROSS = 11;

/** What the cross attack of a card does besides its damage. */
export function useCrossText(effect: number): string {
  const { attack, specialty } = useMarks();
  const counter = effect >= ZERO_CROSS + ATTACKS.length;
  const values = {
    attack: attack?.[effect - (counter ? COUNTER_CROSS : ZERO_CROSS)] ?? "",
    colour: specialty?.[effect - TRIPLE_CROSS] ?? "",
  };
  const kind =
    CROSS_WORDS[effect] ?? (effect >= TRIPLE_CROSS ? "triple" : counter ? "counter" : "zero");
  return useText(effect > 0 ? `card_duel.cross.${kind}` : "", values);
}

/** The letters after which a name shrinks and after which it takes two lines. */
export interface NameRoom {
  tight: number;
  split: number;
}

const CARD_ROOM: NameRoom = { tight: 18, split: 24 };

export interface FittedName {
  lines: readonly string[];
  look: "" | "tight" | "long";
}

/** A name in a room: smaller letters for a long one, two lines for a longer one. */
export function fitName(name: string, room = CARD_ROOM): FittedName {
  if (name.length > room.split) {
    const middle = name.length / 2;
    const spaces = [...name.matchAll(/ /g)].map(({ index }) => index);
    const [split] = spaces.sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle));
    if (split !== undefined) {
      return { lines: [name.slice(0, split), name.slice(split + 1)], look: "long" };
    }
  }
  return { lines: [name], look: name.length > room.tight ? "tight" : "" };
}
