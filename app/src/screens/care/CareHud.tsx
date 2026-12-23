import { useEffect, useState } from "react";
import arrows from "../../assets/hint_arrows.png";
import type { Answer } from "../../contract/names";
import { usePrompt } from "../../contract/game";
import { useQuery } from "../../contract/query";
import { useText } from "../../contract/text";
import { Bar } from "../../parts/Bar";
import { type Rect, Sprite } from "../../parts/Sprite";
import "../../styles/care-hud.css";
import "../../styles/notice-bar.css";

type Carer = Answer<"carer.state">;

const SHOWN_MS = 4000;
const PROMPTS: Readonly<Record<string, string>> = {
  scoop: "poop_care.prompt.scoop",
  throw: "poop_care.prompt.throw",
};

const ARROWS = { src: arrows, width: 24, height: 11 };
const TO_PILE: Rect = [0, 0, 12, 11];
const TO_BIN: Rect = [12, 0, 12, 11];
const ARROW_SCALE = 2.5;

const inView = (x: number, y: number) => x >= 0 && x <= 1 && y >= 0 && y <= 1;
const placeOf = (x: number, y: number) => ({ left: `${x * 100}%`, top: `${y * 100}%` });

/** The key that picks up a pile or empties the bag, over the thing or at the foot. */
function CarePrompt({ carer }: { carer: Carer }) {
  const text = useText(PROMPTS[carer.prompt] ?? "");
  const key = usePrompt("scoop");
  if (text === "") return null;
  const here = inView(carer.prompt_x, carer.prompt_y);
  return (
    <div
      className={`care-prompt ${here ? "at-pile" : ""}`}
      style={here ? placeOf(carer.prompt_x, carer.prompt_y) : {}}
    >
      <span className="care-prompt-key">{key}</span>
      <span>{text}</span>
    </div>
  );
}

/** Points from the player to the next pile, or to a bin. */
function Hint({ carer }: { carer: Carer }) {
  const { hint, hint_x: x, hint_y: y, hint_angle: angle } = carer;
  if (hint === "" || !inView(x, y)) return null;
  return (
    <div className="care-hint" style={{ ...placeOf(x, y), transform: `rotate(${angle}deg)` }}>
      <div className="care-hint-nudge">
        <Sprite of={ARROWS} rect={hint === "bin" ? TO_BIN : TO_PILE} scale={ARROW_SCALE} />
      </div>
    </div>
  );
}

/** Whether the points have just changed. */
function useJustScored(revision: number): boolean {
  const [seen] = useState({ revision });
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (seen.revision === revision) return;
    seen.revision = revision;
    setShown(true);
    const timer = setTimeout(() => setShown(false), SHOWN_MS);
    return () => clearTimeout(timer);
  }, [revision]);
  return shown;
}

function CarerLevel({ carer, scored }: { carer: Carer; scored: boolean }) {
  const { bag, capacity, popup } = carer;
  const bagText = useText("poop_care.bag", { count: bag, capacity });
  const level = useText(carer.level_key);
  const score = useText("poop_care.bar.score", { score: carer.score });
  return (
    <div className="carer-level">
      <div className="carer-line">
        <span key={bag} className="carer-bag">
          {bagText}
        </span>
        {scored && popup !== 0 && (
          <span className={`carer-popup ${popup < 0 ? "lost" : ""}`}>
            {popup > 0 ? `+${popup}` : popup}
          </span>
        )}
      </div>
      <div className="carer-line">
        <span className="carer-name">{level}</span>
        <span className="carer-score">{score}</span>
      </div>
      <Bar fill={carer.progress} />
    </div>
  );
}

function Toast() {
  const toast = useQuery("carer.notice");
  const name = useText(toast?.name_key ?? "");
  const thing = useText(toast?.thing_key ?? "");
  const text = useText(toast?.key ?? "", { name, thing, number: toast?.number ?? 0 });
  return toast ? <div className="notice-bar">{text}</div> : null;
}

/** What the carer does over the field: the prompt, the way, the level and its news. */
export function CareHud() {
  const carer = useQuery("carer.state");
  const panels = useQuery("field.panels_shown") === true;
  const scored = useJustScored(carer?.popup_revision ?? 0);
  return (
    <div className="over-field care-hud">
      {carer && <CarePrompt carer={carer} />}
      {carer && <Hint carer={carer} />}
      {carer?.kit && panels && (scored || carer.prompt !== "") && (
        <CarerLevel carer={carer} scored={scored} />
      )}
      <Toast />
    </div>
  );
}
