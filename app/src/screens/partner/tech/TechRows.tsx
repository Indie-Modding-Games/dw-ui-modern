import { usePlaces } from "../../../contract/places";
import { useText } from "../../../contract/text";
import { FitText } from "../../../parts/FitText";
import { Glyph, isGlyph } from "../../../parts/Glyph";
import type { Face } from "../../../parts/text-width";
import { type PerSkin, useSkin } from "../../../skins/use-skin";
import { BoostedNumber } from "./BoostedNumber";
import { type Technique, techniqueAt } from "./use-techniques";

const EQUIPPED = [0, 1, 2] as const;
const FINISHER = 4;

interface Rooms {
  name: number;
  /** While the techniques are changed. */
  editing: number;
  final: number;
  face: Face;
  size: number;
  /** Whether a row says more than its power. */
  whole: boolean;
}

const ROOMS: PerSkin<Rooms> = {
  pixel: { name: 414, editing: 414, final: 414, face: "body", size: 30, whole: true },
  astra: { name: 184, editing: 262, final: 174, face: "small", size: 26, whole: false },
};

/** The letter of a range in the original's list, "S L W A". */
export function useRangeLetter(range: number): string {
  const letters = useText("main.tech_view_labels.0000").trim().split(/\s+/);
  return letters[range - 1] ?? "";
}

export function EffectMark({ effect }: { effect: number }) {
  const name = `effect-${effect}`;
  return isGlyph(name) ? <Glyph name={name} /> : null;
}

const COLUMNS = ["power", "mp", "range", "effect"] as const;
const COLUMN = { size: 26, face: "small" } as const;
const COLUMN_ROOMS = { power: 102, mp: 60, range: 78, effect: 99 };

function Column({ name }: { name: (typeof COLUMNS)[number] }) {
  const text = useText(`partner_menu.tech.${name}`);
  return (
    <div className={`tech-column ${name}`}>
      <FitText text={text} room={COLUMN_ROOMS[name]} {...COLUMN} />
    </div>
  );
}

function Columns({ look }: { look: "set" | "final" }) {
  const shown = COLUMNS.filter((name) => look === "set" || name !== "mp");
  return (
    <div className={`tech-columns ${look}`}>
      {shown.map((name) => (
        <Column key={name} name={name} />
      ))}
    </div>
  );
}

interface TechRowProps {
  technique: Technique | null;
  look: string;
  room: number;
}

function TechRow({ technique, look, room }: TechRowProps) {
  const { face, size, whole } = useSkin(ROOMS);
  const range = useRangeLetter(technique?.range ?? 0);
  const name = useText(technique?.name ?? "");
  const final = look === "final";
  return (
    <div className={`tech-row ${look}`}>
      {technique && (
        <>
          <div className="tech-name">
            <FitText text={name} room={room} size={size} face={face} />
          </div>
          <BoostedNumber look="power" value={technique.power} boosted={technique.boosted} />
          {whole && !final && (
            <BoostedNumber look="mp" value={technique.mp} boosted={technique.boosted} />
          )}
          {whole && !final && <span className="tech-range">{range}</span>}
          {whole && (
            <div className="tech-effect">
              <EffectMark effect={technique.effect} />
            </div>
          )}
        </>
      )}
    </div>
  );
}

/** What the partner fights with. */
export function TechSet({ editing }: { editing: boolean }) {
  const equipped = usePlaces("partner.technique.<n>.<id>");
  const rooms = useSkin(ROOMS);
  return (
    <>
      <div className="tech-heading set">{useText("partner_menu.tech.set")}</div>
      {rooms.whole && <Columns look="set" />}
      {EQUIPPED.map((row) => (
        <TechRow
          key={row}
          technique={techniqueAt(equipped, row)}
          look={`row-${row}`}
          room={editing ? rooms.editing : rooms.name}
        />
      ))}
    </>
  );
}

export function FinalTechnique() {
  const equipped = usePlaces("partner.technique.<n>.<id>");
  const { final, whole } = useSkin(ROOMS);
  return (
    <>
      <div className="tech-heading final">{useText("partner_menu.tech.final")}</div>
      {whole && <Columns look="final" />}
      <TechRow technique={techniqueAt(equipped, FINISHER)} look="final" room={final} />
    </>
  );
}
