import { useState } from "react";
import { cue, useStep } from "../../../../contract/game";
import { useText } from "../../../../contract/text";
import { FitText } from "../../../../parts/FitText";
import type { Face } from "../../../../parts/text-width";
import { type PerSkin, useSkin } from "../../../../skins/use-skin";
import { SmallSpecies } from "../SmallSpecies";
import { RequirementsBox } from "./RequirementsBox";
import type { Branch, Tree } from "./tree";
import type { Cell } from "./use-chart";
import { useRequirements } from "./use-requirements";

const ICON = 48;
const OWN = { left: 420, top: 201 };
const DOT = 3;
const BANDS = [-1, 0, 1];

const LETTERS: PerSkin<{ face: Face; size: number }> = {
  pixel: { face: "body", size: 30 },
  astra: { face: "small", size: 26 },
};

/** How the partner stands with a form, on its own tree. */
type Verdict = "" | "ready" | "far";

function TreeCell({
  cell,
  left,
  top,
  dim,
}: {
  cell: Cell;
  left: number;
  top: number;
  dim?: boolean;
}) {
  return (
    <div className={`tree-cell ${dim ? "dim" : ""}`} style={{ left, top }}>
      {cell.raised && (
        <SmallSpecies source={cell.source} left={cell.left} top={cell.top} size={ICON} />
      )}
    </div>
  );
}

function Way({ branch, verdict }: { branch: Branch; verdict: Verdict }) {
  const { lines, paint } = branch;
  return (
    <>
      {lines.map(({ left, top, width, turn }, segment) =>
        BANDS.map((band) => (
          <div
            key={`${segment}.${band}`}
            className={`tree-line ${verdict} ${band === 0 ? "middle" : ""}`}
            style={{
              left,
              top: top + band * DOT,
              width,
              transform: `rotate(${turn}deg)`,
              ...(verdict === "" && { backgroundColor: band === 0 ? paint.middle : paint.edge }),
            }}
          />
        )),
      )}
    </>
  );
}

const nextFocus = (focus: number | null, last: number, count: number, step: string) => {
  if (focus === null) return step === "left" ? null : Math.min(last, count - 1);
  if (step === "left") return null;
  if (step === "right") return focus;
  return (focus + (step === "up" ? -1 : 1) + count) % count;
};

const DIRECTIONS = new Set(["up", "down", "left", "right"]);

interface ChartTreeProps {
  source: Cell;
  tree: Tree;
  cells: readonly Cell[];
}

/** What a form comes from and what it can become, with what each of those asks. */
export function ChartTree({ source, tree, cells }: ChartTreeProps) {
  const letters = useSkin(LETTERS);
  const requirements = useRequirements(cells);
  const on = requirements.on && tree.to.length > 0;
  const outlook = on ? requirements.outlookFor(source) : undefined;
  const picked = tree.to.findIndex(({ cell }) => cell.species === outlook?.next);
  const [last, setLast] = useState(Math.max(0, picked));
  const [chosen, choose] = useState<number | null>(Math.max(0, picked));
  const focus = on ? chosen : null;
  const target = focus === null ? undefined : tree.to[focus];

  useStep((step) => {
    if (!on || !DIRECTIONS.has(step)) return;
    const next = nextFocus(focus, last, tree.to.length, step);
    if (next === focus) return;
    if (focus !== null) setLast(focus);
    choose(next);
    cue("move");
  });

  const verdictOf = ({ cell }: Branch): Verdict => {
    const isReady = requirements.isReady(cell, source);
    if (isReady === undefined) return "";
    return isReady ? "ready" : "far";
  };

  return (
    <div className="chart-tree">
      {tree.insets.map((inset, at) => (
        <div key={at} className="player-inset" style={inset} />
      ))}
      {!target &&
        tree.from.map((branch) => <Way key={branch.cell.at} branch={branch} verdict="" />)}
      {tree.to.map((branch) => (
        <Way key={branch.cell.at} branch={branch} verdict={verdictOf(branch)} />
      ))}
      <TreeCell cell={source} {...OWN} />
      {!target && tree.from.map((branch) => <TreeCell key={branch.cell.at} {...branch} />)}
      {tree.to.map((branch) => (
        <TreeCell key={branch.cell.at} {...branch} dim={verdictOf(branch) === "far"} />
      ))}
      {target && <div className="tab-cursor" style={{ left: target.left - 9, top: target.top }} />}
      <div className="tab-title tree held-center">
        <FitText text={useText("pause_menu.chart_tree")} room={400} {...letters} held="center" />
      </div>
      <div className={`tree-level held-center stage-text ${source.stage ?? ""}`}>
        <FitText text={useText(source.stageName)} room={324} {...letters} held="center" />
      </div>
      <div className="tree-name held-center">
        <FitText text={useText(source.name)} room={396} {...letters} held="center" />
      </div>
      {target && (
        <RequirementsBox
          of={requirements.of(
            target.cell,
            source,
            tree.to.map(({ cell }) => cell),
          )}
        />
      )}
    </div>
  );
}
