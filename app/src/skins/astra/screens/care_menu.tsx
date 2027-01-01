import { useEffect, useState } from "react";
import { useSetting } from "../../../contract/game";
import {
  canTend,
  type Need,
  tend,
  useCareResult,
  useNeeds,
  useNeedTexts,
} from "../../../contract/screens/care_menu";
import { useText } from "../../../contract/text";
import { Prompt } from "../../../parts/Prompt";
import { Scrim } from "../../../parts/Scrim";
import { type RowFocus, useRows } from "../../../parts/use-rows";
import { NeedIcon } from "../../../screens/hud/NeedIcon";
import { useNeedStep } from "../../../screens/hud/need-motion";
import "./care_menu.css";

/** Nine medals in a row, with room for the one that grows. */
export const room = { width: 1000, height: 480 };

const LONGEST = 9;
const medal = (at: number) => `medal-${at}`;

interface MedalProps {
  need: Need;
  /** Its place in the row, which says when it comes up. */
  at: number;
  focused: boolean;
  focus: RowFocus;
}

/** A need as a medal: it comes up in its turn, and its icon moves while it is chosen or urgent. */
function Medal({ need, at, focused, focus }: MedalProps) {
  const still = useSetting("reduced_motion") === true;
  const step = useNeedStep(need.need, !still && (focused || need.urgent), 0);
  return (
    <div className={`astra-care-turn turn-${at}`}>
      {need.urgent && <div className="astra-care-alarm" />}
      <button
        className={`astra-care-medal ${need.urgent ? "urgent" : ""}`}
        {...focus}
        onClick={() => tend(need)}
      >
        <NeedIcon need={need.need} small={false} step={step} />
      </button>
    </div>
  );
}

/** What the chosen medal is about. */
function About({ need }: { need: Need }) {
  const { name, help } = useNeedTexts(need);
  const urgent = useText("care_menu.urgent");
  return (
    <div className="astra-care-about">
      <div className="astra-care-heading">
        <span className="astra-care-name">{name}</span>
        {need.urgent && <span className="astra-care-urgent">{urgent}</span>}
      </div>
      <span className="astra-care-help">{help}</span>
    </div>
  );
}

function Needs({ needs }: { needs: readonly Need[] }) {
  const { row, focused, focus } = useRows(medal(0));
  const [chosen, setChosen] = useState(0);
  const last = needs.length - 1;
  // The last one leaves with the focus when it is tended here.
  const at = Math.min(chosen, last);
  useEffect(() => {
    if (chosen > last) focus(medal(last));
  }, [chosen, last]);
  useEffect(() => {
    const now = needs.findIndex((_, place) => medal(place) === focused);
    if (now >= 0) setChosen(now);
  }, [focused]);
  const need = needs[at]!;
  return (
    <>
      <div className="astra-care-card">
        <About key={`${at}${need.need}`} need={need} />
      </div>
      <div className="astra-care-row" data-focus-wrap="horizontal">
        {needs.map((each, place) => (
          <Medal
            key={place}
            need={each}
            at={place}
            focused={place === at}
            focus={row(medal(place))}
          />
        ))}
      </div>
      <div className="astra-care-keys">
        {canTend(need) && <Prompt action="confirm" text="care_menu.act" />}
        <Prompt action="cancel" text="care_menu.back" />
      </div>
    </>
  );
}

function Nothing() {
  return (
    <>
      <div className="astra-care-card">
        <div className="astra-care-about">
          <span className="astra-care-help">{useText("care_menu.empty")}</span>
        </div>
      </div>
      <div className="astra-care-keys">
        <Prompt action="cancel" text="care_menu.back" />
      </div>
    </>
  );
}

function Result() {
  const text = useCareResult();
  return text === "" ? null : (
    <span key={text} className="astra-care-result">
      {text}
    </span>
  );
}

/** The needs as a row of medals at the foot of the window, so the partner stays in sight. */
export default function CareMenu() {
  const needs = useNeeds();
  const title = useText("care_menu.title");
  if (!needs) return null;
  return (
    <Scrim look="scrim astra-care-scrim">
      <div className="astra-care">
        <Result />
        <span className="astra-care-title">{title}</span>
        {needs.length === 0 ? <Nothing /> : <Needs needs={needs.slice(0, LONGEST)} />}
      </div>
    </Scrim>
  );
}
