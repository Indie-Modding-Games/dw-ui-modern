import { useEffect, useRef, useState } from "react";
import { useStep } from "../../../../contract/game";
import { useText } from "../../../../contract/text";
import { FitText } from "../../../../parts/FitText";
import { textWidth } from "../../../../parts/text-width";
import { useRows } from "../../../../parts/use-rows";
import { CHOICES_PER_PAGE, type Techniques } from "../../../../screens/partner/tech/use-techniques";
import { TechCard } from "./TechCard";
import { COLUMNS, entryOf, type State, STATES, TechGrid } from "./TechGrid";

/** The letters of the legend, and the room that its words and the number of the page take, in dp. */
const LEGEND_LETTERS = 19;
const LEGEND_ROOM = 356;
const PAGES_ROOM = 70;

/** Where a step past the edge of the grid leads on the page beside. */
function acrossPages(place: number, step: string): { by: number; to: number } | null {
  if (step === "down" && place + COLUMNS >= CHOICES_PER_PAGE) return { by: 1, to: place % COLUMNS };
  if (step === "up" && place < COLUMNS) return { by: -1, to: CHOICES_PER_PAGE - COLUMNS + place };
  return null;
}

/** Chooses what the partner fights with, among all the techniques there are. */
export function TechPage({ techniques }: { techniques: Techniques }) {
  const { choices, pages, toggle } = techniques;
  const meanings: [State, string][] = [
    ["equipped", useText(STATES.equipped)],
    ["known", useText(STATES.known)],
    ["learnable", useText(STATES.learnable)],
    ["useless", useText(STATES.useless)],
  ];
  const written = meanings.reduce((width, [, text]) => width + textWidth(text), 0) * LEGEND_LETTERS;
  const shrunk =
    LEGEND_LETTERS * Math.min(1, (pages > 1 ? LEGEND_ROOM - PAGES_ROOM : LEGEND_ROOM) / written);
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
          {meanings.map(([state, text]) => (
            <div key={state} className="astra-tech-meaning">
              <div className={`astra-tech-swatch ${state}`} />
              <div style={{ width: textWidth(text) * shrunk }}>
                <FitText text={text} room={textWidth(text) * shrunk} size={LEGEND_LETTERS} />
              </div>
            </div>
          ))}
          {pages > 1 && <span className="astra-tech-pages">{`${page + 1} / ${pages}`}</span>}
        </div>
      </div>
      <div className="astra-partner-box card">{focused && <TechCard choice={focused} />}</div>
    </div>
  );
}
