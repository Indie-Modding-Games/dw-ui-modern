import { useEffect, useState } from "react";
import type { Answer } from "../../contract/names";
import { useControl, useSetting } from "../../contract/game";
import { useQuery } from "../../contract/query";
import { useText } from "../../contract/text";
import { Bar } from "../../parts/Bar";
import { ArrowMark } from "../../parts/ArrowMark";
import { KeyFace } from "../../parts/KeyFace";
import { SafeArea } from "../../parts/SafeArea";
import "../../styles/care-hud.css";
import "../../styles/notice-bar.css";

type Carer = Answer<"carer.state">;

const SHOWN_MS = 4000;
const PROMPTS: Readonly<Record<string, string>> = {
  scoop: "poop_care.prompt.scoop",
  throw: "poop_care.prompt.throw",
};

const ARROW = 30;
const OUT = -1;

const inView = (x: number, y: number) => x >= 0 && x <= 1 && y >= 0 && y <= 1;
const placeOf = (x: number, y: number) => ({ left: `${x * 100}%`, top: `${y * 100}%` });

/** The key that picks up a pile or empties the bag, over the thing or at the foot. */
function CarePrompt() {
  const text = useText(PROMPTS[useSetting("poop_care.prompt") ?? ""] ?? "");
  const x = useSetting("poop_care.prompt_x") ?? OUT;
  const y = useSetting("poop_care.prompt_y") ?? OUT;
  const key = useControl("scoop");
  if (text === "") return null;
  const here = inView(x, y);
  return (
    <div className={`care-prompt ${here ? "at-pile" : ""}`} style={here ? placeOf(x, y) : {}}>
      <span className="care-prompt-key">
        <KeyFace of={key} />
      </span>
      <span>{text}</span>
    </div>
  );
}

/** Points from the player to the next pile, or to a bin. */
function Hint() {
  const hint = useSetting("poop_care.hint") ?? "";
  const x = useSetting("poop_care.hint_x") ?? OUT;
  const y = useSetting("poop_care.hint_y") ?? OUT;
  const angle = useSetting("poop_care.hint_angle") ?? 0;
  if (hint === "" || !inView(x, y)) return null;
  return (
    <div className="care-hint" style={{ ...placeOf(x, y), transform: `rotate(${angle}deg)` }}>
      <div className="care-hint-nudge">
        <ArrowMark look={hint === "bin" ? "to-bin" : "to-pile"} size={ARROW} />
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
  const shown = useSetting("poop_care.toast.shown") === true;
  const name = useText(useSetting("poop_care.toast.name") ?? "");
  const thing = useText(useSetting("poop_care.toast.thing") ?? "");
  const number = useSetting("poop_care.toast.number") ?? 0;
  const text = useText(useSetting("poop_care.toast.key") ?? "", { name, thing, number });
  if (!shown) return null;
  return <div className="notice-bar">{text}</div>;
}

/**
 * What the carer does over the field: the prompt, the way, the level and its news. What moves with
 * the player is read from its settings, since `carer.changed` only tells of the score and the bag.
 */
export function CareHud() {
  const on = useSetting("poop_care.on") === true;
  const carer = useQuery("carer.state");
  const panels = useSetting("hud.shown") === true;
  const waits = (useSetting("poop_care.prompt") ?? "") !== "";
  const scored = useJustScored(carer?.popup_revision ?? 0);
  if (!on) return null;
  return (
    <div className="over-field care-hud">
      <CarePrompt />
      <Hint />
      <SafeArea>
        {carer?.kit && panels && (scored || waits) && <CarerLevel carer={carer} scored={scored} />}
        <Toast />
      </SafeArea>
    </div>
  );
}
