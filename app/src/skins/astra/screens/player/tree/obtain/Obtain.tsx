import { FitText } from "../../../../../../parts/FitText";
import { conditionsOf } from "../../../../../../screens/pause/player/chart/conditions";
import { deedFor, itemFor } from "../../../../../../screens/pause/player/chart/other-ways";
import type { Cell } from "../../../../../../screens/pause/player/chart/use-chart";
import type { ChartRequirements } from "../../../../../../screens/pause/player/chart/use-requirements";
import { FormRow } from "../FormRow";
import { useTreeText } from "../texts";
import { useFormName } from "../use-form-name";
import { type Forest, formsAt } from "../use-forest";
import { Conditions } from "./Conditions";
import { OtherWays } from "./OtherWays";
import "./obtain.css";

const FIRST_LEVEL = 1;
const MOST_PARENTS = 5;

interface ObtainProps {
  forest: Forest;
  requirements: ChartRequirements;
  target: Cell;
  /** The form that the branch comes by, whose requirements are told. */
  cameFrom: Cell | undefined;
  onEnter: (form: Cell) => void;
}

/** How to get a form: who it comes from, what it asks, and its other ways. */
export function Obtain({ forest, requirements, target, cameFrom, onEnter }: ObtainProps) {
  const { kin, partner } = forest;
  const parents = formsAt(forest, kin.parents[target.at] ?? []);
  // What the partner already meets says more than what any other parent would need.
  const source = parents.find((parent) => parent === partner) ?? cameFrom;
  return (
    <div className="astra-obtain">
      <Who target={target} parents={parents} onEnter={onEnter} />
      <How forest={forest} requirements={requirements} target={target} source={source} />
    </div>
  );
}

interface WhoProps {
  target: Cell;
  parents: readonly Cell[];
  onEnter: (form: Cell) => void;
}

function Who({ target, parents, onEnter }: WhoProps) {
  const from = useTreeText("from");
  return (
    <div className="astra-obtain-who">
      <span className="astra-obtain-title">{useTreeText("obtain")}</span>
      <div className="astra-obtain-name">
        <FitText text={useFormName(target)} room={184} size={28} />
      </div>
      {parents.length > 0 && <span className="astra-obtain-from">{from}</span>}
      <div className="astra-obtain-parents">
        <FormRow forms={parents} room={MOST_PARENTS} look="past" onPick={onEnter} />
      </div>
    </div>
  );
}

interface HowProps extends Pick<ObtainProps, "forest" | "requirements" | "target"> {
  source: Cell | undefined;
}

function How({ forest, requirements, target, source }: HowProps) {
  const unknown = useTreeText("unknown", "pause_menu.evoreq.unknown");
  const hatches = useTreeText("hatches", "pause_menu.evoreq.special");
  if (!target.raised) return <div className="astra-obtain-say off">{unknown}</div>;
  if (target.level === FIRST_LEVEL) return <div className="astra-obtain-say">{hatches}</div>;
  if (!requirements.on) return null;

  const siblings = source ? formsAt(forest, forest.kin.children[source.at] ?? []) : [];
  const asked = source && requirements.of(target, source, siblings);
  const conditions = asked && conditionsOf(asked);
  const item = itemFor(target.id);
  const deed = deedFor(target.id);
  const given = forest.cells.find(({ level }) => level === target.level - 1)?.stageName ?? "";
  // That it is special is only worth telling when nothing tells how.
  const tells = conditions && (!conditions.special || (!item && !deed));
  return (
    <>
      {tells && <Conditions of={conditions} score={asked?.score} />}
      {(item || deed) && <OtherWays item={item} deed={deed} given={given} only={!tells} />}
    </>
  );
}
