import type { Words } from "../../contract/own-text";
import { useText } from "../../contract/text";
import { useTouch } from "../../contract/touch";
import { Scrim } from "../../parts/Scrim";
import { SectionTitle } from "../../parts/SectionTitle";
import { SideScroll, useTopRow } from "../../parts/SideScroll";
import { TextFieldPrompts } from "../../parts/TextFieldPrompts";
import { useRing } from "../../parts/use-ring";
import { type RowFocus, type Rows, useRows } from "../../parts/use-rows";
import { ChangeHint } from "../pause/OptionActions";
import { Scenery } from "../title/Scenery";
import { ChoiceCard } from "./ChoiceCard";
import { ChoiceRow } from "./ChoiceRow";
import type { Choice } from "./choices";
import { RESEED, SEED, SeedAction, SeedCard, SeedField } from "./Seed";
import { Summary } from "./Summary";
import { useNewGameText } from "./texts";
import "../../styles/new-game-setup.css";

export const START = "start";
const BACK = "back";

const BY_KEYS = { shown: 15, row: 38 };
const BY_TOUCH = { shown: 9, row: 60 };

export interface Section {
  title: Words;
  choices: readonly Choice[];
  /** The rows of the seed, under those. */
  seed?: { rows: readonly string[]; onChoose: (id: string) => void };
}

const idsIn = ({ choices, seed }: Section): readonly string[] => [
  ...choices.map(({ id }) => id),
  ...(seed?.rows ?? []),
];

/** Down and up go through them all, and round. */
function ringOf(ids: readonly string[]) {
  const to = (by: number) =>
    Object.fromEntries(ids.map((id, at) => [id, ids[(at + by + ids.length) % ids.length]!]));
  return { down: to(1), up: to(-1) };
}

interface SetupWindowProps {
  sections: readonly Section[];
  /** The row with the focus at first. */
  first?: string;
  /** Whether a seed is being written. */
  editing?: boolean;
  onStart: () => void;
  onBack: () => void;
}

/** All that a new game asks, in sections, beside what the focused row means. */
export function SetupWindow(props: SetupWindowProps) {
  const { sections, first = START, editing = false, onStart, onBack } = props;
  const rows = useRows(first, !editing);
  useRing(rows, editing ? {} : ringOf([...sections.flatMap(idsIn), START, BACK]));
  const choices = sections.flatMap((section) => section.choices);
  const focused = choices.find(({ id }) => id === rows.focused);
  const seedRows = sections.flatMap(({ seed }) => seed?.rows ?? []);
  const atSeed = editing || seedRows.includes(rows.focused);
  const touch = useTouch();
  const { shown, row } = touch ? BY_TOUCH : BY_KEYS;
  const lines = sections.flatMap((section) => ["", ...idsIn(section)]);
  const top = useTopRow(lines.indexOf(rows.focused || " "), shown, lines.length);
  return (
    <Scrim look="scrim title-back" back={<Scenery soft />}>
      <div className={`setup value-rows ${touch ? "touch" : ""}`}>
        <div className="setup-body">
          <div className="setup-list">
            <span className="setup-title">{useText("main_menu.new_game")}</span>
            <div className="setup-rows">
              <div className="setup-scroll" style={{ height: shown * row }}>
                <div style={{ transform: `translateY(${(top % 1) * row}px)` }}>
                  {sections.map((section) => (
                    <SectionRows key={section.title.own} section={section} rows={rows} />
                  ))}
                </div>
              </div>
              <SideScroll top={top} shown={shown} total={lines.length} />
            </div>
          </div>
          <div className="setup-side">
            {focused && !editing ? (
              <ChoiceCard key={focused.id} choice={focused} />
            ) : atSeed ? (
              <SeedCard at={rows.focused || SEED} dealt={seedRows.includes(RESEED)} />
            ) : (
              <Summary choices={choices} />
            )}
            <div className="setup-ends">
              <End
                text={useText("new_game_rules.start")}
                look="go"
                focus={rows.row(START)}
                onChoose={onStart}
              />
              <End text={useText("common.back")} focus={rows.row(BACK)} onChoose={onBack} />
            </div>
          </div>
        </div>
        <div className="setup-foot">
          {!editing && <ChangeHint />}
          <TextFieldPrompts editing={editing} confirm="common.accept" cancel="common.back" />
        </div>
      </div>
    </Scrim>
  );
}

function SectionRows({ section, rows }: { section: Section; rows: Rows }) {
  const { title, choices, seed } = section;
  return (
    <div>
      <SectionTitle text={useNewGameText(title)} />
      {choices.map((choice) => (
        <ChoiceRow key={choice.id} choice={choice} rows={rows} />
      ))}
      {seed?.rows.map((id) =>
        id === SEED ? (
          <SeedField
            key={id}
            rows={rows}
            dealt={seed.rows.includes(RESEED)}
            onChoose={seed.onChoose}
          />
        ) : (
          <SeedAction key={id} id={id} rows={rows} onChoose={seed.onChoose} />
        ),
      )}
    </div>
  );
}

interface EndProps {
  text: string;
  look?: string;
  focus: RowFocus;
  onChoose: () => void;
}

function End({ text, look = "", focus, onChoose }: EndProps) {
  return (
    <button className={`setup-end ${look}`} {...focus} onClick={onChoose}>
      {text}
    </button>
  );
}
