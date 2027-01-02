import { useState } from "react";
import { cue, useStep } from "../../../../../../contract/game";
import { useText } from "../../../../../../contract/text";
import { FitText } from "../../../../../../parts/FitText";
import type { Cell } from "../../../../../../screens/pause/player/chart/use-chart";
import { useRequirements } from "../../../../../../screens/pause/player/chart/use-requirements";
import { Obtain } from "../obtain/Obtain";
import { useTreeText } from "../texts";
import { useFormName } from "../use-form-name";
import { type Forest, formsAt } from "../use-forest";
import { Figure } from "./Figure";
import { Next, type NextForm } from "./Next";
import { Past } from "./Past";
import { useTrail } from "./use-trail";
import "./branch.css";

interface BranchViewProps {
  forest: Forest;
  /** The open form. */
  at: number;
  onAt: (at: number) => void;
  onBack: () => void;
}

/** One form from near: where it comes from, what it can become, and how to get each. */
export function BranchView({ forest, at, onAt, onBack }: BranchViewProps) {
  const { cells, kin, partner } = forest;
  const open = cells[at]!;
  const requirements = useRequirements(cells);
  const trail = useTrail(forest, at, onAt);
  const past = formsAt(forest, trail.past);
  const children = formsAt(forest, kin.children[at] ?? []);
  // Nothing is pointed at while the cursor is on the open form itself.
  const [pointed, setPointed] = useState<number | null>(null);
  const target = (pointed === null ? undefined : children[pointed]) ?? open;

  const enter = (form: Cell) => {
    if (!form.raised) return;
    trail.enter(form.at);
    setPointed(null);
    cue("confirm");
  };
  const point = (to: number | null) => {
    setPointed(to);
    cue("move");
  };
  /** The first that is known, for the cursor to have something to tell. */
  const first = Math.max(
    0,
    children.findIndex(({ raised }) => raised),
  );
  const ahead = () => {
    if (pointed !== null) enter(target);
    else if (children.length > 0) point(first);
  };
  const turn = (step: number) => {
    if (children.length === 0) return;
    point(pointed === null ? first : (pointed + step + children.length) % children.length);
  };
  const behind = () => {
    const before = past.at(-1);
    if (pointed !== null) point(null);
    else if (before) enter(before);
  };
  const moves: Readonly<Record<string, () => void>> = {
    cancel: onBack,
    confirm: ahead,
    right: ahead,
    left: behind,
    up: () => turn(-1),
    down: () => turn(1),
  };
  useStep((step) => moves[step]?.());

  const nextForms = children.map((form): NextForm => ({
    form,
    score: form.raised ? requirements.of(form, open, children).score : undefined,
    later: formsAt(forest, kin.children[form.at] ?? []),
  }));
  return (
    <div className="astra-tree-page">
      <Past forms={past} onEnter={enter} />
      <Next
        forms={nextForms}
        pointed={pointed}
        onPoint={(to) => (to === pointed ? enter(target) : point(to))}
      />
      <Figure form={open} onPick={() => point(null)} />
      <Name form={open} isPartner={open === partner} at={pointed === null} />
      <Obtain
        forest={forest}
        requirements={requirements}
        target={target}
        cameFrom={target === open ? past.at(-1) : open}
        onEnter={enter}
      />
    </div>
  );
}

function Name({ form, isPartner, at }: { form: Cell; isPartner: boolean; at: boolean }) {
  const partner = useTreeText("partner");
  const facts = [useText(form.stageName), isPartner ? partner : ""];
  return (
    <div className={`astra-branch-name ${at ? "at" : ""}`}>
      <FitText text={useFormName(form)} room={300} size={32} held="center" />
      <span className="astra-branch-stage">{facts.filter((fact) => fact !== "").join(" · ")}</span>
      <div className="astra-branch-mark" />
    </div>
  );
}
