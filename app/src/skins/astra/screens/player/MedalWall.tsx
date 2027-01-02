import { cue, openScreen, useStep } from "../../../../contract/game";
import { useText } from "../../../../contract/text";
import { FitText } from "../../../../parts/FitText";
import { Ribbon } from "../../../../parts/Ribbon";
import { useCursor } from "../../../../parts/use-cursor";
import type { TabProps } from "../../../../screens/pause/player/tabs";
import {
  MEDAL_PLACES,
  MEDALS,
  useMedals,
  useMedalTexts,
} from "../../../../screens/pause/player/use-medals";
import { usePlayerText } from "./texts";

const COLUMNS = 8;
const ROWS = Math.ceil(MEDALS / COLUMNS);
const RIBBON = 76;
const ROOM = 610;

/** The medals, and under them what the chosen one was won for. */
export function MedalWall({ mode, onMode }: TabProps) {
  const medals = useMedals();
  const cursor = useCursor(MEDALS, ROWS, COLUMNS);
  const choosing = mode === "cursor";
  const won = medals.filter((held) => held).length;

  useStep((step) => {
    if (!choosing) return;
    if (step === "cancel") onMode("tabs");
    else if (step === "confirm") openScreen("collections");
    else cursor.move(step);
  });

  const pick = (at: number) => {
    cursor.pick(at);
    onMode("cursor");
    cue("move");
  };

  return (
    <div className="astra-player-box medals">
      <div className="astra-player-title">
        <span>{useText("pause_menu.player_medals")}</span>
        <span className="astra-medals-count">{`${won} / ${MEDALS}`}</span>
      </div>
      <div className="astra-medals">
        {MEDAL_PLACES.map((at) => (
          <div
            key={at}
            className={`astra-medal ${choosing && at === cursor.at ? "at" : ""}`}
            onClick={() => pick(at)}
          >
            <Ribbon height={RIBBON} held={medals[at] === true} won={medals[at] === true} />
          </div>
        ))}
      </div>
      <div className="astra-medal-tells">
        {choosing ? (
          <Told at={cursor.at} held={medals[cursor.at] === true} />
        ) : (
          <Hint any={won > 0} />
        )}
      </div>
    </div>
  );
}

function Hint({ any }: { any: boolean }) {
  return <span className="astra-medal-line">{usePlayerText(any ? "hint" : "none", "")}</span>;
}

function Told({ at, held }: { at: number; held: boolean }) {
  const { name, lines } = useMedalTexts(at, held);
  const locked = usePlayerText("locked", "collections.locked");
  const help = usePlayerText("locked-help", "");
  return (
    <div key={at} className="astra-medal-told">
      <div className={`astra-medal-name ${held ? "" : "off"}`}>
        <FitText text={held ? name : locked} room={ROOM} size={26} />
      </div>
      {(held ? lines : [help]).map((line, row) => (
        <span key={row} className="astra-medal-line">
          {line}
        </span>
      ))}
    </div>
  );
}
