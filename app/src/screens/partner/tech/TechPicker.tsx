import { memo, useEffect, useRef, useState } from "react";
import { useSetting, useStep } from "../../../contract/game";
import { usePlaces } from "../../../contract/places";
import { useText } from "../../../contract/text";
import { FitText } from "../../../parts/FitText";
import { isSpecialty, Specialty } from "../../../parts/Glyph";
import { Key } from "../../../parts/Prompt";
import { usePicture } from "../../../parts/Sprite";
import { useTicks } from "../../../parts/use-ticks";
import { type RowFocus, useRows } from "../../../parts/use-rows";
import { type PerSkin, useSkin } from "../../../skins/use-skin";
import { BoostArrow } from "./BoostedNumber";
import { TechInfo } from "./TechInfo";
import { type Choice, CHOICES_PER_PAGE, type Techniques } from "./use-techniques";

const COLUMNS = 8;
const ROWS = CHOICES_PER_PAGE / COLUMNS;
const TURNS = 4;

const ROOMS: PerSkin<{ name: number; size: number; help: boolean }> = {
  pixel: { name: 146, size: 26, help: true },
  astra: { name: 110, size: 22, help: false },
};

const upTo = (count: number) => Array.from({ length: count }, (_, index) => index);
const entryOf = (index: number) => `choice-${index}`;

/** The picture of a specialty of a pack. */
function PackSpecialty({ special }: { special: number }) {
  const icon = usePlaces("partner.specialty.<n>.<id>").text(`${special}.icon`);
  const picture = usePicture(icon);
  return picture ? <img className="pack-specialty" src={picture.src} /> : null;
}

const lookOf = ({ known, equipped, slot }: Choice): string =>
  [known && "known", slot >= 0 && "compatible", equipped && "equipped"].filter(Boolean).join(" ");

interface CellProps {
  choice: Choice;
  second: boolean;
}

const Cell = memo(function Cell({ choice, second }: CellProps) {
  const { known, special, boosted } = choice;
  return (
    <div className={`tech-cell ${lookOf(choice)}`}>
      {known &&
        (isSpecialty(special) ? (
          <Specialty special={special} second={second} />
        ) : (
          <PackSpecialty special={special} />
        ))}
      <div className="tech-shade" />
      {boosted && <BoostArrow up />}
    </div>
  );
});

interface ChoiceButtonProps extends CellProps {
  place: number;
  focus: RowFocus;
  onToggle: () => void;
}

function ChoiceButton({ choice, second, place, focus, onToggle }: ChoiceButtonProps) {
  return (
    <button className={`tech-choice column-${place % COLUMNS}`} {...focus} onClick={onToggle}>
      <Cell choice={choice} second={second && choice.known} />
    </button>
  );
}

function RowName({ page, row }: { page: number; row: number }) {
  const { name: room, size } = useSkin(ROOMS);
  const rows = usePlaces("partner.technique.row.<n>.special");
  const names = usePlaces("partner.specialty.<n>.<id>");
  const own = page === 0 ? row : rows.number(`${page * ROWS + row}`);
  const key = isSpecialty(own) ? `partner_menu.tech.category.${own}` : names.text(`${own}.name`);
  return (
    <div className="tech-row-name held-right">
      <FitText text={useText(key)} room={room} size={size} face="small" held="right" />
    </div>
  );
}

/** Where a step past the edge of the grid leads on the page beside. */
function acrossPages(place: number, step: string): { by: number; to: number } | null {
  if (step === "down" && place + COLUMNS >= CHOICES_PER_PAGE) return { by: 1, to: place % COLUMNS };
  if (step === "up" && place < COLUMNS) return { by: -1, to: CHOICES_PER_PAGE - COLUMNS + place };
  return null;
}

/** Every technique there is, a specialty a row, with what the focused one does. */
export function TechPicker({ techniques }: { techniques: Techniques }) {
  const { choices, pages, toggle, helped } = techniques;
  const start = choices.find(({ available }) => available)?.index ?? 0;
  const [page, setPage] = useState(Math.floor(start / CHOICES_PER_PAGE));
  const withHelp = useSkin(ROOMS).help;
  const presses = useSetting("partner_menu.extra_presses") ?? 0;
  const pressed = useRef(presses);
  const rows = useRows(entryOf(start), !helped);
  const wanted = useRef("");
  const second = useTicks(TURNS, true) % 2 === 1;
  const first = page * CHOICES_PER_PAGE;
  const focused = choices.find(({ index }) => entryOf(index) === rows.focused);

  useEffect(() => {
    if (wanted.current !== "") rows.focus(wanted.current);
  }, [page]);

  useEffect(() => {
    if (presses !== pressed.current && withHelp) techniques.help(true);
    pressed.current = presses;
  }, [presses]);

  useStep((step) => {
    if (helped) return;
    const over = focused && acrossPages(focused.index - first, step);
    const next = page + (over?.by ?? 0);
    if (!over || next < 0 || next >= pages) return;
    wanted.current = entryOf(next * CHOICES_PER_PAGE + over.to);
    setPage(next);
  });

  return (
    <>
      <div className="tech-heading choices">{useText("partner_menu.tech.techs")}</div>
      <div className="tech-row-names">
        {upTo(ROWS).map((row) => (
          <RowName key={row} page={page} row={row} />
        ))}
      </div>
      <div className="tech-column-names">
        {upTo(COLUMNS).map((column) => (
          <span key={column} className="tech-column-name">
            {column + 1}
          </span>
        ))}
      </div>
      <div className="tech-picker">
        {choices.slice(first, first + CHOICES_PER_PAGE).map((choice, place) => (
          <ChoiceButton
            key={choice.index}
            choice={choice}
            second={second}
            place={place}
            focus={rows.row(entryOf(choice.index))}
            onToggle={() => toggle(choice)}
          />
        ))}
      </div>
      <TechInfo choice={focused?.known ? focused : null} />
      {withHelp && <HelpHint />}
    </>
  );
}

function HelpHint() {
  const first = useText("partner_menu.tech.help_first");
  const second = useText("partner_menu.tech.help_second");
  return (
    <div className="tech-help-hint">
      <span>{`${first} ${second}`}</span>
      <Key action="extra" />
    </div>
  );
}
