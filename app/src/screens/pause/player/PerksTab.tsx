import { useSetting } from "../../../contract/game";
import { usePlaces } from "../../../contract/places";
import { useText } from "../../../contract/text";
import { FitText } from "../../../parts/FitText";
import type { Face } from "../../../parts/text-width";
import { type PerSkin, useSkin } from "../../../skins/use-skin";
import { CountedHead } from "./CountedHead";
import { Rule } from "./Rules";
import { usePerkSentence } from "./use-perk-sentence";

const LEVELS = Array.from({ length: 10 }, (_, at) => at + 1);

const LETTERS: PerSkin<{ level: number; perks: number; face: Face; size: number }> = {
  pixel: { level: 120, perks: 714, face: "body", size: 30 },
  astra: { level: 110, perks: 726, face: "small", size: 26 },
};

function PerkRow({ level, reached, line }: { level: number; reached: number; line: string }) {
  const { level: levelRoom, perks: perksRoom, ...letters } = useSkin(LETTERS);
  const sentence = usePerkSentence(line);
  const look = `${level <= reached ? "reached" : ""} ${level === reached ? "current" : ""}`;
  return (
    <div className={`perk-row ${look}`}>
      <div className="perk-level">
        <FitText text={useText("pause_menu.perk_level", { level })} room={levelRoom} {...letters} />
      </div>
      <div className="perk-text">
        <FitText text={sentence} room={perksRoom} {...letters} />
      </div>
    </div>
  );
}

export function PerksTab() {
  const level = useSetting("player.level") ?? 0;
  const lines = usePlaces("player.perks.level.<n>");
  return (
    <div className="perks-tab">
      <CountedHead text="pause_menu.perks_level" count={level} />
      <Rule look="under-counts" />
      <div className="perk-rows">
        {LEVELS.map((one) => (
          <PerkRow key={one} level={one} reached={level} line={lines.text(`${one}`)} />
        ))}
      </div>
    </div>
  );
}
