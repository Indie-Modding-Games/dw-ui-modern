import { useSetting } from "../../contract/game";
import { useText } from "../../contract/text";
import { PromptedText } from "../../parts/PromptedText";
import { PackIcon } from "../../parts/PackIcon";
import "../../styles/curling.css";
import "../../styles/talk.css";
import "../../styles/text-colors.css";
import { CurlingCup } from "./CurlingCup";
import { RecruitScore } from "./RecruitScore";
import { DIGITS, SHEET } from "./sheet";

const PIXEL = 3;
const DIGIT = 48;
const FACE = 96;
const PLATE = 144;
const READY = 453;
const HAND = 72;
const CHEVRON = 48;
const CHEVRON_STEP = 3;
const CHEVRONS = 10;
/** Where the gauge of each team is, from the middle of the screen. */
const GAUGES = [
  { x: -50, icon: SHEET.player },
  { x: 50, icon: SHEET.opponent },
] as const;
/** Where the hand points at each rack of stones. */
const HANDS = [-120, 100] as const;
const HAND_TOP = -45;
const HAND_ROW = 30;
const TITLE_COLOR = 7;
const TEXT_COLOR = 1;
const QUESTION = ["curling.prompt.play", "curling.prompt.rules"] as const;

function Digit({ of: digit }: { of: number }) {
  const rect = (DIGITS[digit] ?? DIGITS[0] ?? []).join(" ");
  return <PackIcon icon={SHEET.digits} rect={rect} size={DIGIT} />;
}

function Scores() {
  const second = useSetting("curling_hud.second") === 1;
  return (
    <>
      <div className="stones-face">
        <PackIcon icon={SHEET.playerFace} rect="112 24 32 32" size={FACE} />
      </div>
      <div className="stones-face opponent">
        {second ? (
          <PackIcon icon={SHEET.secondFace} rect="176 24 32 32" size={FACE} />
        ) : (
          <PackIcon icon={SHEET.opponentFace} rect="144 24 32 32" size={FACE} />
        )}
      </div>
      <div className="stones-plate">
        <PackIcon icon={SHEET.player} rect="24 56 48 32" size={PLATE} />
      </div>
      <div className="stones-plate opponent">
        <PackIcon icon={SHEET.opponent} rect="24 56 48 32" size={PLATE} />
      </div>
      <div className="stones-score">
        <Digit of={useSetting("curling_hud.score_0_tens") ?? 0} />
        <Digit of={useSetting("curling_hud.score_0_units") ?? 0} />
      </div>
      <div className="stones-score opponent">
        <Digit of={useSetting("curling_hud.score_1_tens") ?? 0} />
        <Digit of={useSetting("curling_hud.score_1_units") ?? 0} />
      </div>
    </>
  );
}

function Gauge({ x, icon }: { x: number; icon: string }) {
  const chevrons = Math.floor(useSetting("curling_hud.chevrons") ?? 0);
  return (
    <div className="stones-gauge" style={{ left: x * PIXEL }}>
      <PackIcon icon={icon} rect="0 24 48 16" size={PLATE} />
      {Array.from({ length: chevrons }, (_, at) => (
        <div key={at} className="stones-chevron" style={{ left: at * CHEVRON_STEP * PIXEL }}>
          <PackIcon
            icon={at < CHEVRONS - 1 ? SHEET.player : SHEET.lastChevron}
            rect="48 24 16 16"
            size={CHEVRON}
          />
        </div>
      ))}
    </div>
  );
}

function Hand({ x, row }: { x: number; row: number }) {
  return (
    <div
      className="stones-hand"
      style={{ left: x * PIXEL, top: (row * HAND_ROW + HAND_TOP) * PIXEL }}
    >
      <PackIcon icon={SHEET.opponent} rect="0 40 24 24" size={HAND} />
    </div>
  );
}

function Hint({ text, color }: { text: string; color: number }) {
  return (
    <div className="story-row">
      <PromptedText text={useText(text)} color={color} originalButtons />
    </div>
  );
}

function Question({ text, chosen }: { text: string; chosen: boolean }) {
  return (
    <div className="story-row">
      {chosen && <div className="choice-mark" />}
      <span>{useText(text)}</span>
    </div>
  );
}

/** What the rules say, and whether to play. */
function Talk() {
  const name = useSetting("curling_hud.hint_name") ?? "";
  const lines = [
    useSetting("curling_hud.hint_1") ?? "",
    useSetting("curling_hud.hint_2") ?? "",
    useSetting("curling_hud.hint_3") ?? "",
  ];
  const prompt = useSetting("curling_hud.prompt") ?? -1;
  if (name === "" && prompt < 0) return null;
  return (
    <div className="story-box">
      {name !== "" && <Hint text={name} color={TITLE_COLOR} />}
      {name !== "" && lines.map((line, at) => <Hint key={at} text={line} color={TEXT_COLOR} />)}
      {prompt >= 0 &&
        QUESTION.map((text, at) => <Question key={text} text={text} chosen={at === prompt} />)}
    </div>
  );
}

function Match() {
  const gauge = GAUGES[Math.floor(useSetting("curling_hud.gauge_team") ?? -1)];
  const hand = HANDS[Math.floor(useSetting("curling_hud.hand_team") ?? -1)];
  const row = Math.floor(useSetting("curling_hud.hand_row") ?? 0);
  const ready = useSetting("curling_hud.ready") === 1;
  return (
    <>
      <div className="stones-middle">
        <Scores />
        {ready && (
          <div className="stones-ready">
            <PackIcon icon={SHEET.ready} rect="104 62 151 10" size={READY} />
          </div>
        )}
        {gauge && <Gauge {...gauge} />}
        {hand !== undefined && <Hand x={hand} row={row} />}
      </div>
      {useSetting("curling_recruit.shown") === true && <RecruitScore />}
      <Talk />
    </>
  );
}

/** The game of the stones: its score, who throws, and its cup. */
export function CurlingHud() {
  const cup = useSetting("curling_cup.shown") === true;
  const counted = useSetting("curling_cup.standings") === true;
  const standings = cup && counted;
  return (
    <>
      {!standings && <Match />}
      {cup && <CurlingCup standings={standings} />}
    </>
  );
}
