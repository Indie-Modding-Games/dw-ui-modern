import type { ReactNode } from "react";
import { useStep } from "../../contract/game";
import { useText } from "../../contract/text";
import { FitText } from "../../parts/FitText";
import { Ribbon } from "../../parts/Ribbon";
import { textWidth } from "../../parts/text-width";
import { useCursor } from "../../parts/use-cursor";
import { type PerSkin, useSkin } from "../../skins/use-skin";
import { Progress } from "./CareCard";
import type { CareRow } from "./overview";

const ROWS = 8;
const ROW_RIBBON = 36;
const LETTERS = 26;
/** What the name and the count share, and what the bar of a locked row takes of it. */
const ROW_ROOM: PerSkin<number> = { pixel: 377, astra: 401 };
const BAR_ROOM = 82;

function EntryRow(props: { entry: CareRow; at: boolean; onPick: () => void }) {
  const { entry, at, onPick } = props;
  const look = entry.held ? "held" : entry.news ? "" : "locked";
  const bar = entry.held || !entry.goal ? 0 : BAR_ROOM;
  const room = useSkin(ROW_ROOM) - bar - textWidth(entry.brief, "small") * LETTERS;
  return (
    <div className={`care-row ${look} ${at ? "at" : ""}`} onClick={onPick}>
      <div className="entry-cursor" />
      <div className="care-ribbon">
        <Ribbon height={ROW_RIBBON} held={entry.held} won={entry.held} />
      </div>
      <div className="care-name">
        <FitText text={entry.name} room={room} size={LETTERS} />
      </div>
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
