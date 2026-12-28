import { useEffect } from "react";
import { cue, openScreen, tell, useStep } from "../../../contract/game";
import { useActive } from "../../../contract/active";
import { useText } from "../../../contract/text";
import { FitText } from "../../../parts/FitText";
import { Ribbon } from "../../../parts/Ribbon";
import { useCursor } from "../../../parts/use-cursor";
import { Rule } from "./Rules";
import { TabPrompts } from "./TabPrompts";
import type { TabProps } from "./tabs";
import { MEDAL_COLUMNS, MEDAL_PLACES, MEDALS, useMedals, useMedalTexts } from "./use-medals";

const RIBBON = 72;
const NO_FIGURE = -1;
const COLUMN = 114;
const ROW = 72;
const LETTERS = 30;
const PROMPTS_ROOM = 560;

/** Every medal, also the ones of the packs, and the cups. */
const openCollections = () => openScreen("collections");

const cellAt = (at: number, left: number, top: number) => ({
  left: left + (at % MEDAL_COLUMNS) * COLUMN,
  top: top + Math.floor(at / MEDAL_COLUMNS) * ROW,
});

/** Asks the game to turn a medal, as long as the page shows it. */
function useFigure(figure: number): void {
  useEffect(() => tell("report.pause_menu.medal", { value: figure }), [figure]);
  useEffect(() => () => tell("report.pause_menu.medal", { value: NO_FIGURE }), []);
}

export function MedalsTab({ mode, onMode }: TabProps) {
  const active = useActive();
  const medals = useMedals();
  const cursor = useCursor(MEDALS, MEDALS / MEDAL_COLUMNS, MEDAL_COLUMNS);
  const selecting = mode === "cursor";
  const held = medals[cursor.at] === true;
  const { name, lines } = useMedalTexts(cursor.at, held);
  useFigure(held && active ? cursor.at : NO_FIGURE);

  useStep((step) => {
    if (!selecting) {
      if (step === "confirm") cursor.pick(0);
    } else if (step === "cancel") onMode("tabs");
    else if (step === "tab_next") openCollections();
    else cursor.move(step);
  });

  const pick = (at: number) => {
    cursor.pick(at);
    onMode("cursor");
    cue("move");
  };

  return (
    <div className="medals-tab">
      <div className="tab-title medals held-center">
        <FitText
          text={useText("pause_menu.medals_chart")}
          room={324}
          size={LETTERS}
          held="center"
        />
      </div>
      <Rule look="medals-head" />
      <Rule look="medals-middle" />
      <Rule look="medals-foot" />
      <Rule look="medals-side" />
      {MEDAL_PLACES.map((at) => (
        <div key={at} className="medal-slot" style={cellAt(at, 75, 81)} onClick={() => pick(at)}>
          <Ribbon height={RIBBON} held={medals[at] === true} won={medals[at] === true} />
        </div>
      ))}
      {selecting && <div className="tab-cursor medal" style={cellAt(cursor.at, 69, 81)} />}
      <div className="player-inset medal-name-box" />
      <div className="medal-text name">
        <FitText text={name} room={500} size={LETTERS} />
      </div>
      {lines.map((line, at) => (
        <div key={at} className={`medal-text line-${at}`}>
          <FitText text={line} room={800} size={LETTERS} />
        </div>
      ))}
      {held && <img className="medal-large" src="host:runtime/medal-figure" />}
      <TabPrompts of="medals" room={PROMPTS_ROOM} onCollections={openCollections} />
    </div>
  );
}
