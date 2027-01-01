import { useSetting } from "../../../../contract/game";
import { type Places, usePlaces } from "../../../../contract/places";
import { useText } from "../../../../contract/text";
import { percentOf } from "../../../../parts/Bar";
import { Gauge } from "./Gauge";
import { usePartnerText } from "./texts";

const HAPPINESS = 0;
const DISCIPLINE = 1;
const VIRUS = 2;

/** What the player looks after through the day. */
export function Care({ extras }: { extras: boolean }) {
  const meters = usePlaces("partner.meter.<n>.<id>");
  return (
    <div className="astra-partner-box half">
      <div className="astra-partner-title">
        {usePartnerText("care", "partner_menu.section.condition")}
      </div>
      <Share meters={meters} row={HAPPINESS} />
      <Share meters={meters} row={DISCIPLINE} />
      {extras && <Tiredness />}
      <Virus meters={meters} />
    </div>
  );
}

/** What ails the partner now, or that nothing does. */
export function Ails() {
  const count = useSetting("partner.condition.count") ?? 0;
  const keys = usePlaces("partner.condition.<n>.key");
  const none = useText("partner_menu.condition.none");
  return (
    <div className="astra-ails">
      {count === 0 && <span className="astra-ail well">{none}</span>}
      {Array.from({ length: count }, (_, row) => (
        <Ail key={row} text={keys.text(`${row}`)} />
      ))}
    </div>
  );
}

function Ail({ text }: { text: string }) {
  return <span className="astra-ail">{useText(text)}</span>;
}

/** Below nothing the bar goes the other way, in the colour of what is bad. */
function Share({ meters, row }: { meters: Places; row: number }) {
  const value = meters.number(`${row}.value`);
  return (
    <Gauge
      label={useText(meters.text(`${row}.label`))}
      value={useText("partner_menu.percent.value", { value })}
      fill={percentOf(Math.abs(value), 0, meters.number(`${row}.max`))}
      look={value < 0 ? "bad" : "good"}
    />
  );
}

function Tiredness() {
  const fields = usePlaces("partner.tiredness.<id>");
  const value = fields.number("value");
  return (
    <Gauge
      label={useText(fields.text("label"))}
      value={useText("partner_menu.percent.value", { value })}
      fill={percentOf(value, fields.number("min"), fields.number("max"))}
      look="bad"
    />
  );
}

/** Out of those that end in a bad evolution. */
function Virus({ meters }: { meters: Places }) {
  const value = meters.number(`${VIRUS}.value`);
  const most = meters.number(`${VIRUS}.max`);
  return (
    <Gauge
      label={useText(meters.text(`${VIRUS}.label`))}
      value={`${value} / ${most}`}
      fill={percentOf(value, 0, most)}
      look="bad"
    />
  );
}
