import { useEffect, useRef, useState } from "react";
import { useStep } from "../../../../contract/game";
import { useText } from "../../../../contract/text";
import { useRows } from "../../../../parts/use-rows";
import { CHOICES_PER_PAGE, type Techniques } from "../../../../screens/partner/tech/use-techniques";
import { Equipped } from "./Equipped";
import { TechCard } from "./TechCard";
import { COLUMNS, entryOf, type State, STATES, TechGrid } from "./TechGrid";

/** Where a step past the edge of the grid leads on the page beside. */
function acrossPages(place: number, step: string): { by: number; to: number } | null {
  if (step === "down" && place + COLUMNS >= CHOICES_PER_PAGE) return { by: 1, to: place % COLUMNS };
  if (step === "up" && place < COLUMNS) return { by: -1, to: CHOICES_PER_PAGE - COLUMNS + place };
  return null;
}

/** Chooses what the partner fights with, among all the techniques there are. */
export function TechPage({ techniques }: { techniques: Techniques }) {
  const { choices, pages, toggle } = techniques;
  const start = choices.find(({ available }) => available)?.index ?? 0;
  const [page, setPage] = useState(Math.floor(start / CHOICES_PER_PAGE));
  const rows = useRows(entryOf(start));
  const wanted = useRef("");
  const focused = choices.find(({ index }) => entryOf(index) === rows.focused);

  useEffect(() => {
    if (wanted.current !== "") rows.focus(wanted.current);
  }, [page]);

  useStep((step) => {
    const over = focused && acrossPages(focused.index - page * CHOICES_PER_PAGE, step);
    const next = page + (over?.by ?? 0);
    if (!over || next < 0 || next >= pages) return;
    wanted.current = entryOf(next * CHOICES_PER_PAGE + over.to);
    setPage(next);
  });

  return (
    <div className="astra-partner-body">
      <div className="astra-partner-box grid">
        <TechGrid choices={choices} page={page} rows={rows} onToggle={toggle} />
        <div className="astra-tech-legend">
          {(Object.keys(STATES) as State[]).map((state) => (
            <Meaning key={state} state={state} />
          ))}
          {pages > 1 && <span className="astra-tech-pages">{`${page + 1} / ${pages}`}</span>}
        </div>
      </div>
      <div className="astra-tech-side">
        <div className="astra-partner-box">
          <div className="astra-partner-title">
            <span>{useText("partner_menu.tech.set")}</span>
          </div>
          <Equipped />
        </div>
        <div className="astra-partner-box card">{focused && <TechCard choice={focused} />}</div>
      </div>
    </div>
  );
}

function Meaning({ state }: { state: State }) {
  return (
    <div className="astra-tech-meaning">
      <div className={`astra-tech-swatch ${state}`} />
      <span>{useText(STATES[state])}</span>
    </div>
  );
}
