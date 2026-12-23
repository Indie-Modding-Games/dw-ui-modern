import { useEffect, useRef, useState } from "react";
import { useStep } from "../../contract/game";
import { useText } from "../../contract/text";
import { type RowFocus, useRows } from "../../parts/use-rows";
import { type Choice, CHOICES_PER_PAGE, type Techniques } from "./use-techniques";

const COLUMNS = 9;

const entryOf = (index: number) => `choice-${index}`;

interface ChoiceButtonProps {
  choice: Choice;
  focus: RowFocus;
  onToggle: () => void;
}

function ChoiceButton({ choice, focus, onToggle }: ChoiceButtonProps) {
  return (
    <button
      className={`tech-choice ${choice.available ? "" : "unavailable"}`}
      {...focus}
      onClick={onToggle}
    >
      <span>{useText(choice.name) || "-"}</span>
    </button>
  );
}

/** Every technique there is, a page at a time; past the last row starts the next page. */
export function TechPicker({ techniques }: { techniques: Techniques }) {
  const { choices, pages, toggle } = techniques;
  const start = choices.find(({ available }) => available)?.index ?? 0;
  const [page, setPage] = useState(Math.floor(start / CHOICES_PER_PAGE));
  const shown = choices.slice(page * CHOICES_PER_PAGE, (page + 1) * CHOICES_PER_PAGE);
  const rows = useRows(entryOf(start));
  const wanted = useRef("");

  useEffect(() => {
    if (wanted.current !== "") rows.focus(wanted.current);
  }, [page]);

  useStep((step) => {
    const place = shown.findIndex(({ index }) => entryOf(index) === rows.focused);
    const turn = step === "down" ? 1 : step === "up" ? -1 : 0;
    const next = page + turn;
    const leaves = turn > 0 ? place + COLUMNS >= shown.length : place < COLUMNS;
    if (turn === 0 || place < 0 || !leaves || next < 0 || next >= pages) return;
    const column = place % COLUMNS;
    const lastRow = CHOICES_PER_PAGE - (CHOICES_PER_PAGE % COLUMNS);
    const to = turn > 0 ? column : Math.min(lastRow + column, CHOICES_PER_PAGE - 1);
    wanted.current = entryOf(next * CHOICES_PER_PAGE + to);
    setPage(next);
  });

  return (
    <div className="tech-picker">
      {shown.map((choice) => (
        <ChoiceButton
          key={choice.index}
          choice={choice}
          focus={rows.row(entryOf(choice.index))}
          onToggle={() => toggle(choice)}
        />
      ))}
    </div>
  );
}
