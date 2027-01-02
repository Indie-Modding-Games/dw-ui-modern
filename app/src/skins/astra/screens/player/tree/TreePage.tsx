import { useEffect, useState } from "react";
import { useSetting } from "../../../../../contract/game";
import type { TabProps } from "../../../../../screens/pause/player/tabs";
import { BranchView } from "./branch/BranchView";
import { StageMap } from "./map/StageMap";
import { useForest } from "./use-forest";
import "./tree.css";

/** Where the tree was left, for the option that remembers it. */
let left: { at: number; opened: boolean } | null = null;

/** The evolution tree: all the forms by their stage, and the branch of the one that is opened. */
export function TreePage({ mode, onMode }: TabProps) {
  const forest = useForest();
  const remembers = useSetting("remember_chart_place") === true;
  const [kept] = useState(remembers ? left : null);
  const [at, setAt] = useState(kept?.at ?? forest.partner?.at ?? 0);
  const opened = mode === "opened";

  useEffect(() => {
    if (kept?.opened) onMode("opened");
  }, []);
  useEffect(() => {
    left = { at, opened };
  }, [at, opened]);

  // The game may still be sending the chart.
  const chosen = forest.cells[at];
  if (!chosen) return <div className="astra-player-box astra-tree" />;
  return (
    <div className="astra-player-box astra-tree">
      {opened ? (
        <BranchView forest={forest} at={at} onAt={setAt} onBack={() => onMode("cursor")} />
      ) : (
        <StageMap
          forest={forest}
          chosen={chosen}
          here={mode === "cursor"}
          onChoose={(to) => {
            setAt(to);
            onMode("cursor");
          }}
          onOpen={() => onMode("opened")}
          onLeave={() => onMode("tabs")}
        />
      )}
    </div>
  );
}
