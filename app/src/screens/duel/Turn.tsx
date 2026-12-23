import { useEffect } from "react";
import { useText } from "../../contract/text";
import { useCardName } from "../../parts/cards/card-texts";
import { OutlinedText } from "../../parts/OutlinedText";
import {
  press,
  pressing,
  type StageName,
  STAGES,
  useDuelPlaces,
  useNumber,
  useWord,
  type Who,
} from "./duel";
import { Piece, PIECES, STAGE_ICONS, STAGE_ICONS_LIT, TableKey, Word } from "./TableParts";

const LONG_STAGE = 10;
const BUTTON_LINE = 1;

/** How long each thing the game tells stays, in seconds, before the next one. */
const STAYS: Readonly<Record<string, number>> = {
  stage: 1.1,
  rival_turn: 1.1,
  rival_redrew: 1.3,
  rival_placed: 1.4,
  rival_charged: 1.3,
  rival_evolved: 1.6,
  rival_support: 1.8,
  you_evolved: 1.4,
  support_failed: 1.6,
  strike: 1.6,
  knockout: 1.8,
  revived: 1.8,
};
const SECOND = 1000;
/** What the game tells across the table and not beside a side. */
const BANDS = ["stage", "rival_turn"];

const useStage = (): number => STAGES.indexOf(useWord("stage") as StageName);

/** Goes to the next thing told by itself, while nothing is over the table. */
export function useNotes(): void {
  const kind = useWord("note.kind");
  const left = useNumber("notes");
  const looking = useNumber("details") === 1;
  const menu = useNumber("menu") >= 0;
  const asked = useWord("ask") !== "";
  const covered = looking || menu || asked;
  const stays = STAYS[kind];
  useEffect(() => {
    if (stays === undefined || covered) return undefined;
    const timer = setTimeout(() => press("next"), stays * SECOND);
    return () => clearTimeout(timer);
  }, [kind, left, covered, stays]);
}

/** The three stages of a turn. */
export function StageMarks() {
  const current = useStage();
  return (
    <>
      {STAGES.map((stage, at) => (
        <StageMark key={stage} stage={stage} at={at} current={current} />
      ))}
    </>
  );
}

function StageMark({ stage, at, current }: { stage: StageName; at: number; current: number }) {
  const name = useText(`card_duel.stage.${stage}`);
  const on = at === current;
  const icon = on ? STAGE_ICONS_LIT[at] : at < current ? PIECES.stageDone : STAGE_ICONS[at];
  return (
    <div className={`turn-stage turn-${stage} ${on ? "current" : ""}`}>
      <Piece rect={icon!} look="turn-icon" />
      <span className={`turn-name ${name.length > LONG_STAGE ? "long" : ""}`}>{name}</span>
    </div>
  );
}

const BUTTON_WORDS: Readonly<Record<string, string>> = {
  attack: "card_duel.option.attack",
  next: "card_duel.prompt.next",
  blocked: "card_duel.prompt.next",
  skip: "card_duel.option.skip",
};

/** The button that ends the stage, and what is missing to end it. */
export function NextButton() {
  const kind = useWord("note.kind");
  const choosing = useNumber("choosing") === 1;
  const button = useWord("button");
  const spot = useWord("spot");
  const goal = useWord("goal");
  const word = useText(BUTTON_WORDS[button] ?? "card_duel.button.skip");
  const missing = choosing ? (button === "blocked" ? "blocked" : goal) : "page";
  const goalText = useText(missing === "" ? "" : `card_duel.goal.${missing}`);
  const told = kind !== "";
  if (!choosing && !told) return null;
  const off = told || button === "blocked";
  const focused = choosing && spot === "next";
  const confirms = told || spot === "next" || spot === "attack";
  return (
    <>
      <div
        className={`table-next ${off ? "off" : ""} ${focused ? "focused" : ""}`}
        onClick={pressing("next")}
      >
        <Piece rect={off ? PIECES.buttonOff : PIECES.button} look="next-box" />
        {!off && <Piece rect={PIECES.buttonLit} look="next-box next-lit" />}
        <OutlinedText text={word} line={BUTTON_LINE} look="next-word" />
      </div>
      {(told || missing !== "") && (
        <div className="table-goal">
          <span className="goal-said">
            {confirms && <TableKey action="confirm" />}
            <span>{goalText}</span>
          </span>
        </div>
      )}
    </>
  );
}

function HintRow({ action, press: does, text }: { action: string; press: string; text: string }) {
  return (
    <div className="hint-row" onClick={pressing(does)}>
      <TableKey action={action} />
      <Word text={text} />
    </div>
  );
}

const PREPARING = ["redraw", "charge"];

/** What the player can do now. */
export function Hint() {
  const choosing = useNumber("choosing") === 1;
  const step = useWord("step");
  const spot = useWord("spot");
  const uses = useDuelPlaces("hand.<n>.use");
  const slot = useNumber("spot.slot");
  const use = spot === "hand" ? uses.text(`${slot}`) : "";
  const charges = useNumber("can_charge") === 1;
  const redraws = useNumber("can_redraw") === 1;
  const battle = useWord("stage") === "battle";
  const title = useText(`card_duel.ask.${PREPARING.includes(step) ? "prepare" : step}`);
  if (!choosing) return null;
  return (
    <div className={`table-hint ${battle ? "over-attacks" : ""}`}>
      <div className="hint-title">{title}</div>
      {use !== "" && <HintRow action="confirm" press="confirm" text={`card_duel.option.${use}`} />}
      {charges && <HintRow action="card_charge" press="charge" text="card_duel.hint.charge" />}
      {redraws && <HintRow action="card_redraw" press="redraw" text="card_duel.option.redraw" />}
      {spot === "deck" && (
        <HintRow action="confirm" press="deck" text="card_duel.option.from_deck" />
      )}
      {step !== "attack" && <HintRow action="card_look" press="view" text="card_duel.hint.look" />}
    </div>
  );
}

/** What a side has just done, beside it. */
export function Note() {
  const kind = useWord("note.kind");
  const who: Who = useWord("note.side") === "rival" ? "rival" : "you";
  const battle = useWord("stage") === "battle";
  const card = useCardName(useNumber("note.card"), "");
  const value = useNumber("note.value");
  const named = kind.startsWith("rival_") || kind.startsWith("you_");
  const key = named ? kind : `${kind}_${who}`;
  const told = kind !== "" && !BANDS.includes(kind);
  const text = useText(told ? `card_duel.note.${key}` : "", { card, value });
  if (!told) return null;
  return <div className={`table-note ${who} ${battle ? "under-attacks" : ""}`}>{text}</div>;
}

/** The stage that starts, or the rival's turn, across the table. */
export function Band() {
  const kind = useWord("note.kind");
  const stage = useWord("stage");
  const at = useStage();
  const turn = useNumber("round");
  const points = useDuelPlaces("side.<n>.points").number("0");
  const rival = kind === "rival_turn";
  const title = useText(rival ? "card_duel.turn_rival" : `card_duel.band.${stage}`);
  const round = useText("card_duel.round", { value: turn });
  const words = useText(`card_duel.band.${stage}_text`, { turn, points });
  if (!BANDS.includes(kind)) return null;
  return (
    <div className={`table-band ${rival ? "rival" : ""}`}>
      {at >= 0 && <Piece rect={STAGE_ICONS_LIT[at]!} look="band-icon" />}
      <div className="band-title">{title}</div>
      <div className="band-text">{rival || stage === "prepare" ? round : words}</div>
    </div>
  );
}
