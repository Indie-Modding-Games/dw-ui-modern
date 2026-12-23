import { useStep } from "../../contract/game";
import { Ribbon } from "../../parts/Ribbon";
import { useCursor } from "../../parts/use-cursor";
import { MedalCard } from "./MedalCard";
import { MedalPicture } from "./MedalPicture";
import type { Medal } from "./medals";

const COLUMNS = 6;
const ROWS = 4;
const RIBBON = 72;
const PICTURE = 60;

function MedalCell(props: { medal: Medal; at: boolean; onPick: () => void }) {
  const { medal, at, onPick } = props;
  return (
    <div className={`medal-cell ${at ? "at" : ""}`} onClick={onPick}>
      {medal.picture === "" ? (
        <Ribbon height={RIBBON} held={medal.held} />
      ) : (
        <div className={`medal-picture ${medal.held ? "" : "locked"}`}>
          <MedalPicture medal={medal} size={PICTURE} />
        </div>
      )}
      {medal.added && <div className="added-mark" />}
    </div>
  );
}

export function MedalsPage({ medals }: { medals: Medal[] }) {
  const cursor = useCursor(medals.length, ROWS, COLUMNS);
  useStep(cursor.move);
  const medal = medals[cursor.at];
  return (
    <div className="collection-page">
      <div className="medal-grid">
        {medals.slice(cursor.top, cursor.top + ROWS * COLUMNS).map((shown, cell) => (
          <MedalCell
            key={cursor.top + cell}
            medal={shown}
            at={cursor.top + cell === cursor.at}
            onPick={() => cursor.pick(cursor.top + cell)}
          />
        ))}
      </div>
      {medal && <MedalCard medal={medal} />}
    </div>
  );
}
