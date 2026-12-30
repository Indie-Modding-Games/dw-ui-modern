import { useEffect, useState } from "react";
import { cue, send, tell, useSetting, useStep } from "../../contract/game";
import { useText } from "../../contract/text";
import { Key, useSameControl } from "../../parts/Prompt";
import { FitText } from "../../parts/FitText";
import { FlatKey } from "../../parts/FlatKey";
import { useCursor } from "../../parts/use-cursor";
import { type PerSkin, useSkin } from "../../skins/use-skin";
import { CupCard } from "./CupCard";
import { CUP_FILTERS, type Cup } from "./cups";

const ROWS = 8;

const NAMES: PerSkin<{ room: number; size: number }> = {
  pixel: { room: 280, size: 30 },
  astra: { room: 310, size: 26 },
};

const askFilter = (filter: string) => tell("report.collections.cup_filter", { value: filter });

function CupRow({ cup, at, onPick }: { cup: Cup; at: boolean; onPick: () => void }) {
  const day = useText(cup.day === "" ? "" : `collections.${cup.day}`);
  return (
    <div className={`cups-row ${at ? "at" : ""} ${cup.added ? "added" : ""}`} onClick={onPick}>
      <div className="entry-cursor" />
      <span className="won-star">{cup.won ? "*" : ""}</span>
      <div className="cups-name">
        <FitText text={useText(cup.name)} {...useSkin(NAMES)} />
      </div>
      <span className="cups-rank">{cup.grade}</span>
      <span className="cups-rank day">{day}</span>
    </div>
  );
}

/** `counter`: opened from the arena, where confirm enters a cup of a pack. */
export function CupsPage({ cups, counter }: { cups: Cup[]; counter: boolean }) {
  const noCups = useText("collections.no_cups");
  const filter = useSetting("collections.cups.filter") ?? CUP_FILTERS[0];
  const notices = useSetting("collections.notice_count") ?? 0;
  const [heard, setHeard] = useState(notices);
  const cursor = useCursor(cups.length, ROWS);
  const cup = cups[cursor.at];

  useEffect(() => {
    if (counter) askFilter("added");
  }, [counter]);

  useStep((step) => {
    if (step === "confirm" && counter && cup?.id) send("collections_enter_cup", cup.id);
    if (step === "left" || step === "right") {
      const at = (CUP_FILTERS as readonly string[]).indexOf(filter) + (step === "left" ? -1 : 1);
      cursor.pick(0);
      askFilter(CUP_FILTERS[(at + CUP_FILTERS.length) % CUP_FILTERS.length]!);
      cue("move");
    } else if (!cursor.move(step)) return;
    setHeard(notices);
  });

  const stick = useSameControl("move_left", "move_right");
  return (
    <div className="collection-page">
      <div className="cup-list">
        <div className="cup-filter">
          {stick ? <FlatKey action="move_left" /> : <Key action="move_left" />}
          <span className="filter-name">{useText(`collections.filter.${filter}`)}</span>
          {!stick && <Key action="move_right" />}
        </div>
        {cups.slice(cursor.top, cursor.top + ROWS).map((shown, row) => (
          <CupRow
            key={cursor.top + row}
            cup={shown}
            at={cursor.top + row === cursor.at}
            onPick={() => cursor.pick(cursor.top + row)}
          />
        ))}
        {cups.length === 0 && <span className="cup-empty">{noCups}</span>}
      </div>
      {cup && <CupCard cup={cup} heard={heard === notices} />}
    </div>
  );
}
