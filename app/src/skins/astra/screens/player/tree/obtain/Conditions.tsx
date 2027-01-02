import { useText } from "../../../../../../contract/text";
import {
  type Condition,
  type Conditions as AllConditions,
  PASSES,
} from "../../../../../../screens/pause/player/chart/conditions";
import type { Row, Score, Words } from "../../../../../../screens/pause/player/chart/requirements";
import { useRequirementWords } from "../../../../../../screens/pause/player/chart/use-requirement-words";

const ONE_COLUMN = 3;
/** The range of a condition that any partner meets. */
const ANY = "0+";

const lookOf = (met: boolean | undefined) => (met === undefined ? "" : met ? "met" : "unmet");

/** What a form asks, by the points it gives: not all of them are needed. */
export function Conditions({
  of: { each, must, notes },
  score,
}: {
  of: AllConditions;
  score?: Score;
}) {
  return (
    <div className="astra-conditions">
      <div className="astra-obtain-head">
        {each.length > 0 && <Enough count={each.length} score={score} />}
        {must.map((row) => (
          <Must key={row.words.key} of={row} />
        ))}
        {notes.map((note) => (
          <Note key={note.words.key} of={note} />
        ))}
      </div>
      <div className="astra-conditions-row">
        {each.map((condition) => (
          <ConditionBox key={condition.title.key} of={condition} />
        ))}
      </div>
    </div>
  );
}

function Enough({ count, score }: { count: number; score?: Score }) {
  const asks = useText("orion.tree.asks", { pass: PASSES, count });
  const meets = useText("orion.tree.meets", {
    met: score?.points ?? 0,
    total: count,
    count,
    pass: score?.pass ?? PASSES,
  });
  return <span className={lookOf(score?.passes)}>{score ? meets : asks}</span>;
}

function Must({ of: { words, met } }: { of: Row }) {
  const always = useText("orion.tree.must");
  return (
    <span className={`astra-obtain-must ${lookOf(met)}`}>
      {[always, useRequirementWords(words)].filter((text) => text !== "").join(": ")}
    </span>
  );
}

function Note({ of: { words, value } }: { of: Row }) {
  const text = useRequirementWords(words);
  const shown = useRequirementWords(value);
  return <span className="astra-obtain-note">{shown === "" ? text : `${text}: ${shown}`}</span>;
}

function ConditionBox({ of: { title, asks, met } }: { of: Condition }) {
  return (
    <div className={`astra-condition ${lookOf(met)}`}>
      <span className="astra-condition-title">{useRequirementWords(title)}</span>
      <div className={`astra-condition-asks ${asks.length > ONE_COLUMN ? "two" : ""}`}>
        {asks.map((ask, at) => (
          <Ask key={at} words={ask.words} look={lookOf(ask.met)} />
        ))}
      </div>
    </div>
  );
}

function Ask({ words, look }: { words: Words; look: string }) {
  const any = useText("orion.tree.any");
  const text = useRequirementWords(words);
  return <span className={`astra-ask ${look}`}>{text === ANY ? any : text}</span>;
}
