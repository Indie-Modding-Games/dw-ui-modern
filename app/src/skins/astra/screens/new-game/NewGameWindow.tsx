import type { ReactNode } from "react";
import type { Words } from "../../../../contract/own-text";
import { useText } from "../../../../contract/text";
import { useTouch } from "../../../../contract/touch";
import { Scrim } from "../../../../parts/Scrim";
import { SideScroll, useTopRow } from "../../../../parts/SideScroll";
import type { RowFocus, Rows } from "../../../../parts/use-rows";
import { Scenery } from "../../../../screens/title/Scenery";
import { SectionTitle } from "../parts/SectionTitle";
import { ChoiceRow } from "./ChoiceRow";
import type { Choice } from "./choices";
import { useNewGameText } from "./texts";
import "./new-game.css";

/** The least it is laid out for, in dp. */
export const ROOM = { width: 1200, height: 712 };
export const START = "start";
export const BACK = "back";

const BY_KEYS = { shown: 14, row: 40 };
const BY_TOUCH = { shown: 9, row: 60 };

export interface Section {
  title: Words;
  choices: readonly Choice[];
  /** Rows of its own under those. */
  more?: readonly { id: string; row: ReactNode }[];
}

const idsIn = ({ choices, more = [] }: Section): readonly string[] =>
  [...choices, ...more].map(({ id }) => id);

/** All that can be focused, from top to bottom. */
export const idsOf = (sections: readonly Section[]): readonly string[] => [
  ...sections.flatMap(idsIn),
  START,
  BACK,
];

/** Down and up go through them all, and round. */
export function ringOf(ids: readonly string[]) {
  const to = (by: number) =>
    Object.fromEntries(ids.map((id, at) => [id, ids[(at + by + ids.length) % ids.length]!]));
  return { down: to(1), up: to(-1) };
}

interface NewGameWindowProps {
  sections: readonly Section[];
  rows: Rows;
  /** What the focused row means. */
  about: ReactNode;
  start: Words;
  onStart: () => void;
  onBack: () => void;
  foot: ReactNode;
}

/** All that a new game asks, in sections, beside what the focused row means. */
export function NewGameWindow(props: NewGameWindowProps) {
  const { sections, rows, about, start, onStart, onBack, foot } = props;
  const touch = useTouch();
  const { shown, row } = touch ? BY_TOUCH : BY_KEYS;
  const lines = sections.flatMap((section) => ["", ...idsIn(section)]);
  const top = useTopRow(lines.indexOf(rows.focused || " "), shown, lines.length);
  return (
    <Scrim look="scrim title-back" back={<Scenery soft />}>
      <div className={`astra-new-game astra-rows ${touch ? "touch" : ""}`}>
        <div className="astra-new-game-body">
          <div className="astra-new-game-list">
            <span className="astra-new-game-title">{useText("main_menu.new_game")}</span>
            <div className="astra-new-game-rows">
              <div className="astra-new-game-scroll" style={{ height: shown * row }}>
                <div style={{ transform: `translateY(${(top % 1) * row}px)` }}>
                  {sections.map((section) => (
                    <SectionRows key={section.title.own} section={section} rows={rows} />
                  ))}
                </div>
              </div>
              <SideScroll top={top} shown={shown} total={lines.length} />
            </div>
          </div>
          <div className="astra-new-game-side">
            {about}
            <div className="astra-new-game-ends">
              <End
                text={useNewGameText(start)}
                look="go"
                focus={rows.row(START)}
                onChoose={onStart}
              />
              <End text={useText("common.back")} focus={rows.row(BACK)} onChoose={onBack} />
            </div>
          </div>
        </div>
        <div className="astra-new-game-foot">{foot}</div>
      </div>
    </Scrim>
  );
}

function SectionRows({ section, rows }: { section: Section; rows: Rows }) {
  const { title, choices, more = [] } = section;
  return (
    <div>
      <SectionTitle text={useNewGameText(title)} />
      {choices.map((choice) => (
        <ChoiceRow key={choice.id} choice={choice} rows={rows} />
      ))}
      {more.map(({ id, row }) => (
        <div key={id}>{row}</div>
      ))}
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
    <button className={`astra-new-game-end ${look}`} {...focus} onClick={onChoose}>
      {text}
    </button>
  );
}
