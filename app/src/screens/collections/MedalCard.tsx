import { command } from "@adoriona/orion-host";
import { useEffect } from "react";
import { useText, useTexts } from "../../contract/text";
import { Bar, percentOf } from "../../parts/Bar";
import { CollectionCard } from "../../parts/Collection";
import { Ribbon } from "../../parts/Ribbon";
import { MedalPicture } from "./MedalPicture";
import type { Goal, Medal } from "./medals";

const NO_FIGURE = -1;
const RIBBON = 72;
const SECRET_NAME = "???";

/** Asks the game to turn the medal at the cursor, as long as the card shows it. */
function useFigure(figure: number): void {
  useEffect(() => void command("report.collections.medal", { value: figure }), [figure]);
  useEffect(() => () => void command("report.collections.medal", { value: NO_FIGURE }), []);
}

function MedalArt({ medal, turning }: { medal: Medal; turning: boolean }) {
  if (turning) {
    return (
      <div className="card-art turning">
        <img className="medal-figure" src="host:runtime/medal-figure" />
      </div>
    );
  }
  return (
    <div className="card-art">
      {medal.picture === "" ? (
        <Ribbon height={RIBBON} held />
      ) : (
        <div className="medal-picture">
          <MedalPicture medal={medal} size={RIBBON} />
        </div>
      )}
    </div>
  );
}

function GoalRow({ goal, checked }: { goal: Goal; checked: boolean }) {
  const { done, goal: wanted } = goal;
  return (
    <div className={`medal-goal ${done >= wanted ? "done" : ""}`}>
      <div className="goal-line">
        {checked && <div className="goal-mark" />}
        <span className="goal-name">{useText(goal.text)}</span>
        <span className="goal-count">{`${done} / ${wanted}`}</span>
      </div>
      {!checked && <Bar look="goal-bar" fill={percentOf(done, 0, wanted)} />}
    </div>
  );
}

function shownGoals({ goals, tiers, held, secret }: Medal): Goal[] {
  if (secret) return [];
  const rows = tiers.length > 0 ? tiers : goals;
  const all = held && tiers.length === 0;
  return rows.map((row) => ({ ...row, done: all ? row.goal : Math.min(row.done, row.goal) }));
}

export function MedalCard({ medal }: { medal: Medal }) {
  const turning = medal.held && medal.figure >= 0 && medal.picture === "";
  useFigure(turning ? medal.figure : NO_FIGURE);
  const name = useText(medal.name);
  const lines = useTexts(medal.secret ? [medal.hint, "", ""] : medal.lines);
  const goals = shownGoals(medal);
  return (
    <CollectionCard
      art={<MedalArt medal={medal} turning={turning} />}
      name={medal.secret ? SECRET_NAME : name}
      tag={useText(medal.held ? "collections.held" : "collections.locked")}
      dimmed={!medal.held}
      lines={lines}
      origin={useText(medal.added ? "collections.added" : "collections.classic")}
    >
      {goals.length > 0 && (
        <div className="medal-goals">
          {goals.map((goal) => (
            <GoalRow
              key={goal.text}
              goal={goal}
              checked={goals.length > 1 && medal.tiers.length === 0}
            />
          ))}
        </div>
      )}
    </CollectionCard>
  );
}
