import { FitText } from "../../../../../../parts/FitText";
import type { Cell } from "../../../../../../screens/pause/player/chart/use-chart";
import { FormPicture } from "../FormPicture";
import type { Point } from "../lines/pieces";
import { Curve } from "../lines/Curve";
import { useFormName } from "../use-form-name";
import { MOST_PAST, pastOf } from "./layout";

interface PastProps {
  forms: readonly Cell[];
  onEnter: (form: Cell) => void;
}

/** Where the open form comes from: the trunk that leads to it. */
export function Past({ forms, onEnter }: PastProps) {
  const seen = forms.slice(-MOST_PAST);
  const { places, trunk } = pastOf(seen.length);
  return (
    <>
      {trunk.map((piece, at) => (
        <Curve key={at} {...piece} look="past" />
      ))}
      {seen.map((form, at) => (
        <PastForm key={form.at} form={form} place={places[at]!} onEnter={() => onEnter(form)} />
      ))}
    </>
  );
}

const BOX = 56;
const ROOM = 92;

function PastForm({ form, place, onEnter }: { form: Cell; place: Point; onEnter: () => void }) {
  const { x, y } = place;
  return (
    <div
      className="astra-past"
      style={{ left: x - ROOM / 2, top: y - BOX / 2, width: ROOM }}
      onClick={onEnter}
    >
      <div className="astra-form-box past">
        <FormPicture form={form} size={48} />
      </div>
      <FitText text={useFormName(form)} room={ROOM} size={18} held="center" />
    </div>
  );
}
