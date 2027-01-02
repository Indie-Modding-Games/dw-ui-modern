import { usePicture } from "../../../../../../parts/Sprite";
import type { Cell } from "../../../../../../screens/pause/player/chart/use-chart";
import { FormPicture } from "../FormPicture";
import { FIGURE } from "./layout";

const PICTURE = 192;

/** The model of a species, which the game would draw and lend by this name. */
const figureOf = (species: string) => `/runtime/digimon/${species}`;

/** The open form in large: its model, or its small picture while the game lends none. */
export function Figure({ form, onPick }: { form: Cell; onPick: () => void }) {
  const model = usePicture(figureOf(form.id));
  return (
    <div className="astra-figure-stand" style={FIGURE} onClick={onPick}>
      <div className="astra-figure-shade" />
      {model ? (
        <img className="astra-figure-model" src={model.src} />
      ) : (
        <div className="astra-figure-picture">
          <FormPicture form={form} size={PICTURE} />
        </div>
      )}
    </div>
  );
}
