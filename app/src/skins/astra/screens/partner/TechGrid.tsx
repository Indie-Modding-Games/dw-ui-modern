import { memo } from "react";
import { usePlaces } from "../../../../contract/places";
import { useText } from "../../../../contract/text";
import { FitText } from "../../../../parts/FitText";
import { isSpecialty, Specialty } from "../../../../parts/Glyph";
import { usePicture } from "../../../../parts/Sprite";
import type { RowFocus, Rows } from "../../../../parts/use-rows";
import { BoostArrow } from "../../../../screens/partner/tech/BoostedNumber";
import { type Choice, CHOICES_PER_PAGE } from "../../../../screens/partner/tech/use-techniques";

export const COLUMNS = 8;
const ROWS = CHOICES_PER_PAGE / COLUMNS;
const NAME = { room: 84, size: 21 };

export const entryOf = (index: number): string => `choice-${index}`;

/** What a cell can be, with the game's word for it. */
export const STATES = {
  equipped: "main.tech_view_labels.0004",
  known: "main.tech_view_labels.0005",
  learnable: "main.tech_view_labels.0006",
  useless: "main.tech_view_labels.0007",
} as const;
export type State = keyof typeof STATES;

export function stateOf({ known, equipped, slot }: Choice): State {
  if (equipped) return "equipped";
  if (slot < 0) return "useless";
  return known ? "known" : "learnable";
}

const upTo = (count: number) => Array.from({ length: count }, (_, index) => index);

interface TechGridProps {
  choices: readonly Choice[];
  page: number;
  rows: Rows;
  onToggle: (choice: Choice) => void;
}

/** Every technique there is, a specialty a row. */
export function TechGrid({ choices, page, rows, onToggle }: TechGridProps) {
  const first = page * CHOICES_PER_PAGE;
  return (
    <div className="astra-tech-grid">
      {upTo(ROWS).map((row) => (
        <div key={row} className="astra-tech-line">
          <RowName page={page} row={row} />
          {choices.slice(first + row * COLUMNS, first + (row + 1) * COLUMNS).map((choice) => (
            <Cell
              key={choice.index}
              choice={choice}
              focus={rows.row(entryOf(choice.index))}
              onToggle={() => onToggle(choice)}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

function RowName({ page, row }: { page: number; row: number }) {
  const specials = usePlaces("partner.technique.row.<n>.special");
  const names = usePlaces("partner.specialty.<n>.<id>");
  const own = page === 0 ? row : specials.number(`${page * ROWS + row}`);
  const key = isSpecialty(own) ? `partner_menu.tech.category.${own}` : names.text(`${own}.name`);
  return (
    <div className="astra-tech-kind">
      <FitText text={useText(key)} {...NAME} />
    </div>
  );
}

interface CellProps {
  choice: Choice;
  focus: RowFocus;
  onToggle: () => void;
}

const Mark = memo(function Mark({ special }: { special: number }) {
  const icon = usePlaces("partner.specialty.<n>.<id>").text(`${special}.icon`);
  const picture = usePicture(isSpecialty(special) ? "" : icon);
  if (isSpecialty(special)) return <Specialty special={special} second={false} />;
  return picture ? <img className="astra-tech-picture" src={picture.src} /> : null;
});

function Cell({ choice, focus, onToggle }: CellProps) {
  const { known, special, boosted } = choice;
  return (
    <button className={`astra-tech-cell ${stateOf(choice)}`} {...focus} onClick={onToggle}>
      {known && <Mark special={special} />}
      {boosted && <BoostArrow up />}
    </button>
  );
}
