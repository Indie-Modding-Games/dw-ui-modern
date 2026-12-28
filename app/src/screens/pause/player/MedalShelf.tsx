import { useState } from "react";
import { FitText } from "../../../parts/FitText";
import { Ribbon } from "../../../parts/Ribbon";
import { MEDAL_COLUMNS, MEDAL_PLACES, useMedals, useMedalTexts } from "./use-medals";

const RIBBON = 64;
const NAME = { room: 376, size: 26, face: "small" } as const;
const PITCH = 72;
const LEFT = 34;
const TOP = 42;

/** The medals in the profile; the pointer asks for the name of one. */
export function MedalShelf() {
  const medals = useMedals();
  const [chosen, choose] = useState(0);
  const { name } = useMedalTexts(chosen, medals[chosen] === true);
  return (
    <div className="medal-shelf">
      {MEDAL_PLACES.map((at) => (
        <div
          key={at}
          className="shelf-medal"
          style={{
            left: LEFT + (at % MEDAL_COLUMNS) * PITCH,
            top: TOP + Math.floor(at / MEDAL_COLUMNS) * PITCH,
          }}
          onClick={() => choose(at)}
        >
          <Ribbon height={RIBBON} held={medals[at] === true} won={medals[at] === true} />
        </div>
      ))}
      <div className="shelf-name held-center">
        <FitText text={name} {...NAME} held="center" />
      </div>
    </div>
  );
}
