import { useSetting } from "../../../contract/game";
import { usePlaces } from "../../../contract/places";
import { useText } from "../../../contract/text";
import { Glyph, isGlyph, isSpecialty, Specialty } from "../../../parts/Glyph";
import { stageOf } from "../../../parts/stages";
import { useTicks } from "../../../parts/use-ticks";
import { type PerSkin, useSkin } from "../../../skins/use-skin";
import "../../../styles/stages.css";

const SPECIALS = 3;
const LIVES = 3;
/** How often a specialty shows its other picture, in times a second. */
const TURNS = 4;

const upTo = (count: number) => Array.from({ length: count }, (_, index) => index);

function Label({ of: name }: { of: string }) {
  return <div className={`field-label ${name}`}>{useText(`partner_menu.profile.${name}`)}</div>;
}

/** What the partner is good at, and its type. */
export function Marks() {
  const specials = usePlaces("partner.profile.special.<n>");
  const type = `type-${useSetting("partner.profile.type") ?? 0}`;
  const second = useTicks(TURNS, true) % 2 === 1;
  const shown = upTo(SPECIALS)
    .filter((place) => specials.has(`${place}`))
    .map((place) => specials.number(`${place}`))
    .filter(isSpecialty);
  return (
    <>
      <Label of="special" />
      <div className="specials">
        {shown.map((special) => (
          <Specialty key={special} special={special} second={second} />
        ))}
      </div>
      <Label of="type" />
      <div className="type-mark">{isGlyph(type) && <Glyph name={type} />}</div>
    </>
  );
}

export function StageBadge() {
  const level = useSetting("partner.profile.level") ?? 0;
  const stage = stageOf(level);
  const name = useText(stage ? `pause_menu.chart_level.${level}` : "");
  return stage ? <div className={`stage-badge ${stage}`}>{name}</div> : null;
}

export function Life({ label }: { label: string }) {
  const lives = useSetting("partner.lives") ?? 0;
  return (
    <>
      <div className="life-label">{label}</div>
      <div className="hearts">
        {upTo(LIVES).map((place) => (
          <Glyph key={place} name={place < lives ? "life" : "no-life"} />
        ))}
      </div>
    </>
  );
}

const CONDITION_KEY = "partner_menu.condition.";
/** Astra says it when nothing is wrong; Retro leaves the place empty. */
const CONDITION: PerSkin<{ scale: number; none: string }> = {
  pixel: { scale: 1, none: "" },
  astra: { scale: 2 / 3, none: `${CONDITION_KEY}none` },
};

export function Conditions() {
  const count = useSetting("partner.condition.count") ?? 0;
  const conditions = usePlaces("partner.condition.<n>.key");
  const { scale, none } = useSkin(CONDITION);
  const nothing = useText(count === 0 ? none : "");
  const names = upTo(count).map((row) => conditions.text(`${row}`).replace(CONDITION_KEY, ""));
  return (
    <div className="conditions">
      {nothing}
      {names.filter(isGlyph).map((name) => (
        <Glyph key={name} name={name} scale={scale} />
      ))}
    </div>
  );
}
