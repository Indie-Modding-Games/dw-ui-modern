import { useEffect, useState } from "react";
import { cue, useSetting, useStep } from "../../../contract/game";
import { useText } from "../../../contract/text";
import { FitText } from "../../../parts/FitText";
import type { Face } from "../../../parts/text-width";
import { useTicks } from "../../../parts/use-ticks";
import { type PerSkin, useSkin } from "../../../skins/use-skin";
import { CountedHead } from "./CountedHead";
import { Rule } from "./Rules";
import { ICON_RATE, isSecondIdle, SmallSpecies } from "./SmallSpecies";
import { TabPrompts } from "./TabPrompts";
import type { TabProps } from "./tabs";
import { useResidents } from "./use-residents";

const COLUMNS = 12;
const PITCH = 73;
const LEFT = 10;
const TOP = 84;
const ICON = 64;
const PROMPTS_ROOM = 640;

const LETTERS: PerSkin<{ face: Face; size: number }> = {
  pixel: { face: "body", size: 30 },
  astra: { face: "small", size: 26 },
};

/** Down from a full row onto a shorter last one lands on its last cell. */
function beside(at: number, count: number, step: string): number {
  const column = at % COLUMNS;
  if (step === "left") return column > 0 ? at - 1 : at;
  if (step === "right") return column < COLUMNS - 1 && at + 1 < count ? at + 1 : at;
  if (step === "up") return at >= COLUMNS ? at - COLUMNS : at;
  if (step !== "down") return at;
  const isLastRow = Math.floor(at / COLUMNS) === Math.floor((count - 1) / COLUMNS);
  return isLastRow ? at : Math.min(at + COLUMNS, count - 1);
}

const placeOf = (at: number) => ({
  left: LEFT + (at % COLUMNS) * PITCH,
  top: TOP + Math.floor(at / COLUMNS) * PITCH,
});

export function CityTab({ mode, onMode }: TabProps) {
  const residents = useResidents();
  const animated = useSetting("animated_icons") === true;
  const tick = useTicks(ICON_RATE, animated);
  const [at, move] = useState(0);
  const letters = useSkin(LETTERS);
  const prosperity = useSetting("player.city.prosperity") ?? 0;
  const label = useText("pause_menu.city_prosperity");
  const selecting = mode === "cursor";
  const resident = selecting ? residents[at] : undefined;
  const name = useText(resident?.name ?? "");
  const joined = residents.filter(({ here }) => here).length;

  useEffect(() => {
    if (residents.length > 0 && at >= residents.length) move(0);
  }, [residents.length]);

  useStep((step) => {
    if (!selecting) return;
    if (step === "cancel") {
      onMode("tabs");
      return;
    }
    const to = beside(at, residents.length, step);
    if (to === at) return;
    move(to);
    cue("move");
  });

  const pick = (to: number) => {
    move(to);
    onMode("cursor");
    cue("move");
  };

  return (
    <div className="city-tab">
      <CountedHead text="pause_menu.city_prosperity" count={prosperity} />
      <div className="city-residents held-right">
        <FitText text={useText("pause_menu.city_residents")} room={276} {...letters} held="right" />
      </div>
      <div className="city-count held-right">
        <FitText text={`${joined}/${residents.length}`} room={132} {...letters} held="right" />
      </div>
      <Rule look="under-counts" />
      {residents.map((one, cell) => (
        <div
          key={cell}
          className={`city-cell level-${one.level}`}
          style={placeOf(cell)}
          onClick={() => pick(cell)}
        >
          <SmallSpecies
            source={one.source}
            left={one.left}
            top={one.top}
            size={ICON}
            grey={!one.here}
            second={one.here && animated && isSecondIdle(tick, cell)}
          />
        </div>
      ))}
      {resident && <div className="city-cursor" style={placeOf(at)} />}
      <div className="player-inset city-name-box" />
      <div className={`city-name ${resident ? "" : "idle"}`}>
        <FitText text={resident ? name : `${label} ${prosperity}`} room={600} {...letters} />
      </div>
      <div className="city-points held-right">{resident ? `+${resident.points}` : ""}</div>
      <TabPrompts of="city" room={PROMPTS_ROOM} />
    </div>
  );
}
