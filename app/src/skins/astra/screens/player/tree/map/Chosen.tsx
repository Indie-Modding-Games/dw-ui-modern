import { useText } from "../../../../../../contract/text";
import { FitText } from "../../../../../../parts/FitText";
import type { Cell } from "../../../../../../screens/pause/player/chart/use-chart";
import { FormPicture } from "../FormPicture";
import { FormRow } from "../FormRow";
import { useTreeText } from "../texts";
import { useFormName } from "../use-form-name";
import { type Forest, formsAt } from "../use-forest";

const ROOM = 290;
const MOST_NEXT = 7;

interface ChosenProps {
  forest: Forest;
  form: Cell;
  onChoose: (at: number) => void;
  onOpen: () => void;
}

/** Who the chosen form is, and what it can become. */
export function Chosen({ forest, form, onChoose, onOpen }: ChosenProps) {
  const founder = forest.cells[forest.families.founder(form.at)];
  const family = useTreeText("family", "", { name: useFormName(founder) });
  const next = formsAt(forest, forest.kin.children[form.at] ?? []);
  const words = {
    next: useTreeText("next", "pause_menu.chart_tree"),
    last: useTreeText("last"),
    open: useTreeText("open", "pause_menu.chart_tree"),
  };
  const facts = [useText(form.stageName), family].filter((fact) => fact !== "").join(" · ");
  return (
    <div className="astra-chosen">
      <FormPicture form={form} size={64} />
      <div className="astra-chosen-who">
        <FitText text={useFormName(form)} room={ROOM} size={28} />
        <div className="astra-chosen-facts">
          <FitText text={facts} room={ROOM} size={20} />
        </div>
      </div>
      <div className="astra-chosen-next">
        <span>{next.length > 0 ? words.next : words.last}</span>
        <FormRow forms={next} room={MOST_NEXT} look="next" onPick={({ at }) => onChoose(at)} />
      </div>
      {form.raised && (
        <button className="astra-chosen-open" tabIndex={-1} onClick={onOpen}>
          {words.open}
        </button>
      )}
    </div>
  );
}
