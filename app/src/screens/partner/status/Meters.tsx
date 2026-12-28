import { type Places, usePlaces } from "../../../contract/places";
import { useText } from "../../../contract/text";
import { Bar, percentOf } from "../../../parts/Bar";
import { FitText } from "../../../parts/FitText";
import { Glyph, type GlyphName } from "../../../parts/Glyph";
import type { Face } from "../../../parts/text-width";
import { type PerSkin, useSkin } from "../../../skins/use-skin";
import type { OriginalLabels } from "./use-original-labels";

interface Rooms {
  icons: boolean;
  label: number;
  value: number;
  face: Face;
  size: number;
  /** The discipline as one bar, and the virus out of the sixteen that end in a bad evolution. */
  whole: boolean;
}

const LABEL = 26;
const ROOMS: PerSkin<Rooms> = {
  pixel: { icons: true, label: 152, value: 64, face: "body", size: 30, whole: true },
  astra: { icons: false, label: 160, value: 76, face: "small", size: 26, whole: false },
};

const HAPPINESS = 0;
const DISCIPLINE = 1;
const VIRUS = 2;
const VIRUS_PART = 6;
const MIDDLE = 50;

interface MeterProps {
  name: string;
  icon: GlyphName;
  label: string;
  fill: number;
  high?: number;
  value: string;
}

function Meter({ name, icon, label, fill, high, value }: MeterProps) {
  const { icons, label: room, value: valueRoom, face, size } = useSkin(ROOMS);
  return (
    <div className={`meter-row ${name}`}>
      {icons && <Glyph name={icon} look="row-icon" />}
      <div className="row-label">
        <FitText text={label} room={room} size={LABEL} face="small" />
      </div>
      <Bar fill={fill} high={high} />
      <div className="row-value held-right">
        <FitText text={value} room={valueRoom} size={size} face={face} held="right" />
      </div>
    </div>
  );
}

const rangeOf = (fields: Places, row: string) => ({
  label: fields.text(`${row}label`),
  value: fields.number(`${row}value`),
  min: fields.number(`${row}min`),
  max: fields.number(`${row}max`),
});

interface RowProps {
  meters: Places;
  label?: string;
}

/** The low half of a meter, with the high one over it. */
const halvesOf = (value: number, min: number, max: number) => {
  const middle = (min + max) / 2;
  return { fill: percentOf(value, min, middle), high: percentOf(value, middle, max) };
};

function Happiness({ meters }: RowProps) {
  const { label, value, min, max } = rangeOf(meters, `${HAPPINESS}.`);
  return (
    <Meter
      name="happiness"
      icon={value < 0 ? "sad" : "happy"}
      label={useText(label)}
      {...halvesOf(value, min, max)}
      value={useText("partner_menu.percent.value", { value })}
    />
  );
}

function Discipline({ meters, label: short }: RowProps) {
  const { label, value, min, max } = rangeOf(meters, `${DISCIPLINE}.`);
  const { whole } = useSkin(ROOMS);
  const name = useText(label);
  return (
    <Meter
      name="discipline"
      icon={value < MIDDLE ? "lenient" : "strict"}
      label={short ?? name}
      {...(whole ? { fill: percentOf(value, min, max) } : halvesOf(value, min, max))}
      value={useText("partner_menu.percent.value", { value })}
    />
  );
}

function Virus({ meters, label: short }: RowProps) {
  const { label, value, min, max } = rangeOf(meters, `${VIRUS}.`);
  const { whole } = useSkin(ROOMS);
  const name = useText(label);
  return (
    <Meter
      name="virus"
      icon="virus"
      label={short ?? name}
      fill={whole ? Math.min(100, value * VIRUS_PART) : percentOf(value, min, max)}
      value={String(value)}
    />
  );
}

function Tiredness() {
  const { value, min, max, label } = rangeOf(usePlaces("partner.tiredness.<id>"), "");
  const { whole } = useSkin(ROOMS);
  return (
    <Meter
      name="tiredness"
      icon="tired"
      label={useText(whole ? "partner_menu.condition.tired" : label)}
      fill={percentOf(value, min, max)}
      value={useText("partner_menu.percent.value", { value })}
    />
  );
}

export function Meters({ labels, extras }: { labels: OriginalLabels; extras: boolean }) {
  const meters = usePlaces("partner.meter.<n>.<id>");
  return (
    <div className={`meters ${extras ? "" : "plain"}`}>
      <Happiness meters={meters} />
      <Discipline meters={meters} label={labels.discipline} />
      {extras && <Tiredness />}
      <Virus meters={meters} label={labels.virus} />
    </div>
  );
}
