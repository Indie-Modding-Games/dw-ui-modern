import type { ReactNode } from "react";
import { useStep } from "../../contract/game";
import { useText } from "../../contract/text";
import { Ribbon } from "../../parts/Ribbon";
import { useCursor } from "../../parts/use-cursor";
import { Progress } from "./CareCard";
import type { CareRow } from "./overview";

const ROWS = 8;
const ROW_RIBBON = 36;

function EntryRow(props: { entry: CareRow; at: boolean; onPick: () => void }) {
  const { entry, at, onPick } = props;
  const look = entry.held ? "held" : entry.news ? "" : "locked";
  return (
    <div className={`care-row ${look} ${at ? "at" : ""}`} onClick={onPick}>
      <div className="entry-cursor" />
      <div className="care-ribbon">
        <Ribbon height={ROW_RIBBON} held={entry.held} won={entry.held} />
      </div>
      <span className="care-name">{entry.name}</span>
      <span className="care-brief">{entry.brief}</span>
      {!entry.held && <Progress entry={entry} look="row-progress" />}
    </div>
  );
}

interface AchievementListProps {
  entries: readonly CareRow[];
  /** The card of the entry at the cursor. */
  card: (at: number) => ReactNode;
}

export function AchievementList({ entries, card }: AchievementListProps) {
  const cursor = useCursor(entries.length, ROWS);
  useStep(cursor.move);
  const none = useText("poop_care.screen.none");
  const entry = entries[cursor.at];
  return (
    <div className="collection-page care-page">
      <div className="care-list">
        {entries.slice(cursor.top, cursor.top + ROWS).map((shown, row) => (
          <EntryRow
            key={shown.id + row}
            entry={shown}
            at={cursor.top + row === cursor.at}
            onPick={() => cursor.pick(cursor.top + row)}
          />
        ))}
        {!entry && <span className="care-none">{none}</span>}
      </div>
      {entry && card(cursor.at)}
    </div>
  );
}
