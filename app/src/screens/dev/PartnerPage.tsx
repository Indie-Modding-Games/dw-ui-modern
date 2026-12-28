import { useSetting } from "../../contract/game";
import { useStepFrom } from "../../parts/use-ring";
import { Caption, Choices, pressed, Step } from "./Controls";
import { Face } from "./Face";
import { grouped } from "./facts";
import { PAGE, type PageProps } from "./page";
import {
  CARE_VALUES,
  type PartnerValue,
  type PressId,
  setValue,
  STAT_VALUES,
  turnValue,
} from "./partner-values";
import { pressChoices } from "./QuickPage";
import { usePartner } from "./use-partner";

const PARTS = Array.from({ length: 10 }, (_, part) => part + 1);
const FACE = 40;
const WHO = { name: 300, level: 500 };
const NAME = 118;
const FIRST: readonly PressId[] = ["heal", "all_max", "care_full"];
const SECOND: readonly PressId[] = ["learn", "sleep", "toilet"];
const ALL = [...STAT_VALUES, ...CARE_VALUES];

interface SliderProps extends Pick<PageProps, "rows" | "asks"> {
  of: PartnerValue;
}

/** A value of the partner in ten parts: a press sets it to one, confirm to its best. */
function Slider({ of, rows, asks }: SliderProps) {
  const { id, label, top, best = top } = of;
  const value = Math.floor(useSetting(`dev_menu.partner.${id}`) ?? 0);
  const lit = Math.round((value / top) * PARTS.length);
  return (
    <button
      className={`dev-row dev-slider of-${id}`}
      {...rows.row(id)}
      onClick={() => setValue(asks, of, best)}
    >
      <Caption words={{ key: label }} width={NAME} />
      <Step by={-1} onStep={(by) => turnValue(asks, of, by)} />
      {PARTS.map((part) => (
        <div
          key={part}
          className={`dev-part ${part <= lit ? "on" : ""}`}
          onClick={pressed(() => setValue(asks, of, Math.round((top * part) / PARTS.length)))}
        />
      ))}
      <Step by={1} onStep={(by) => turnValue(asks, of, by)} />
      <div className="dev-amount">{grouped(value)}</div>
    </button>
  );
}

export function PartnerPage({ rows, asks, entry }: PageProps) {
  const { name, level, picture } = usePartner();
  entry.current = () => STAT_VALUES[0]!.id;
  useStepFrom(rows, (step, from) => {
    const value = ALL.find(({ id }) => id === from);
    if (!value || (step !== "left" && step !== "right")) return;
    rows.focus(from);
    turnValue(asks, value, step === "left" ? -1 : 1);
  });
  const column = (values: readonly PartnerValue[]) => (
    <div className="dev-column">
      {values.map((value) => (
        <Slider key={value.id} of={value} rows={rows} asks={asks} />
      ))}
    </div>
  );
  return (
    <div className="dev-page dev-partner">
      <div className="dev-who">
        <Face picture={picture} name={name} size={FACE} />
        <Caption words={{ plain: name }} width={WHO.name} big />
        <Caption words={{ key: level }} width={WHO.level} />
      </div>
      <div className="dev-columns">
        {column(STAT_VALUES)}
        {column(CARE_VALUES)}
      </div>
      <Choices of={pressChoices(asks, FIRST)} width={PAGE} rows={rows} />
      <Choices of={pressChoices(asks, SECOND)} width={PAGE} rows={rows} />
    </div>
  );
}
