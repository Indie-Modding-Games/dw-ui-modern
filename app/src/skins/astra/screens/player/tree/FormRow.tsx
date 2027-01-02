import type { Cell } from "../../../../../screens/pause/player/chart/use-chart";
import { FormPicture } from "./FormPicture";

const SIDE = 32;

interface FormRowProps {
  forms: readonly Cell[];
  /** The boxes that there is room for; with more forms, the last one tells how many are not seen. */
  room: number;
  /** Whether they come before or after the form they are told of. */
  look: "past" | "next";
  onPick: (form: Cell) => void;
}

/** A few forms in a row, each a way to it. */
export function FormRow({ forms, room, look, onPick }: FormRowProps) {
  const shown = forms.length > room ? forms.slice(0, room - 1) : forms;
  const left = forms.length - shown.length;
  return (
    <>
      {shown.map((form) => (
        <div key={form.at} className={`astra-form-box ${look}`} onClick={() => onPick(form)}>
          <FormPicture form={form} size={SIDE} />
        </div>
      ))}
      {left > 0 && <span className="astra-form-more">+{left}</span>}
    </>
  );
}
