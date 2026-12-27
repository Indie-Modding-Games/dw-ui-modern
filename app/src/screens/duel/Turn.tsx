import { useText } from "../../contract/text";
import { useCardName } from "../../parts/cards/card-texts";
import { isFast, isStill } from "../../parts/motion/timeline";
import { OutlinedText } from "../../parts/OutlinedText";
import { useSeenFor } from "../../parts/use-seen-for";
import {
  tellDuel,
  type StageName,
  STAGES,
  useDuelPlaces,
  useNumber,
  useWord,
  type Who,
} from "./duel";
import { pressing } from "./press";
import { table } from "./motion/table";
import { leavePage } from "./motion/table-motion";
import { Piece, PIECES, STAGE_ICONS, STAGE_ICONS_LIT, TableKey, Word } from "./TableParts";

const LONG_STAGE = 10;
const BUTTON_LINE = 1;

/** How long each thing the game tells stays once what moves is still, and with nothing moving. */
const STAYS: Readonly<Record<string, readonly [moved: number, still: number]>> = {
  stage: [0.75, 1.1],
  rival_turn: [0.75, 1.1],
  rival_redrew: [0.5, 1.3],
  rival_placed: [0.7, 1.4],
  rival_charged: [0.7, 1.3],
  rival_evolved: [0.8, 1.6],
  rival_support: [1.1, 1.8],
  you_evolved: [0.6, 1.4],
  support_failed: [1, 1.6],
  strike: [0.75, 1.6],
  knockout: [0.7, 1.8],
  revived: [0.8, 1.8],
  over: [0.9, 1.6],
};
const FAST_READING = 0.6;
/** What the game tells across the table and not beside a side. */
const BANDS = ["stage", "rival_turn"];

const useStage = (): number => STAGES.indexOf(useWord("stage") as StageName);

function readingTime(kind: string): number | null {
  const stays = STAYS[kind];
  if (!stays) return null;
  return isStill() ? stays[1] : stays[0] * (isFast() ? FAST_READING : 1);
}

/** Goes to the next thing told by itself, while nothing moves nor is over the table. */
export function useNotes(): void {
  const kind = useWord("note.kind");
  const left = useNumber("notes");
  const looking = useNumber("details") === 1;
  const menu = useNumber("menu") >= 0;
  const asked = useWord("ask") !== "";
  const covered = looking || menu || asked;
  const waits = () => !table.timeline.isBusy();
  const turnPage = () => leavePage(() => tellDuel("next"));
  const stays = covered ? null : readingTime(kind);
  useSeenFor(`${kind} ${left}`, stays, turnPage, waits);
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
  const teaching = useWord("lesson.line") !== "";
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
      {(told || missing !== "") && !teaching && (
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
  const teaching = useWord("lesson.line") !== "";
  const title = useText(`card_duel.ask.${PREPARING.includes(step) ? "prepare" : step}`);
  if (!choosing || teaching) return null;
  return (
    <div className={`table-hint ${battle ? "over-attacks" : ""}`} ref={table.poses.ref("hint")}>
      <div className="hint-title">{title}</div>
      {use !== "" && <HintRow action="confirm" press="confirm" text={`card_duel.option.${use}`} />}
      {charges && <HintRow action="card_charge" press="charge" text="card_duel.hint.charge" />}
      {redraws && <HintRow action="card_redraw" press="redraw" text="card_duel.option.redraw" />}
      {spot === "deck" && (
        <HintRow action="confirm" press="deck" text="card_duel.option.from_deck" />
      )}
      {step !== "attack" && <HintRow action="card_look" press="view" text="card_duel.hint.look" />}
      <HintRow
        action="cancel"
        press="cancel"
        text={step === "evolve_target" ? "common.back" : "hud.menu"}
      />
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
  return (
    <div
      key={who}
      className={`table-note ${who} ${battle ? "under-attacks" : ""}`}
      ref={table.poses.ref(`${who}-note`)}
    >
      {text}
    </div>
  );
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
    <div className={`table-band ${rival ? "rival" : ""}`} ref={table.poses.ref("band")}>
      {at >= 0 && (
        <div className="band-icon" ref={table.poses.ref("band-icon")}>
          <Piece rect={STAGE_ICONS_LIT[at]!} look="band-picture" />
        </div>
      )}
      <div className="band-title" ref={table.poses.ref("band-title")}>
        {title}
      </div>
      <div className="band-text" ref={table.poses.ref("band-text")}>
        {rival || stage === "prepare" ? round : words}
      </div>
    </div>
  );
}
