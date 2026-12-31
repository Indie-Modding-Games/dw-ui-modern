import { FitText } from "../../../../parts/FitText";
import { useSides } from "../../../../parts/use-ring";
import type { Rows } from "../../../../parts/use-rows";
import { Turner } from "../parts/Turner";
import type { Choice } from "./choices";
import { useNewGameText } from "./texts";

const LABEL_ROOM = 268;
const VALUE_ROOM = 216;
const LETTERS = 25;

export function ChoiceRow({ choice, rows }: { choice: Choice; rows: Rows }) {
  const { id, label, sides, at, needs, turn } = choice;
  const change = (by: number) => {
    if (!needs) turn(by);
  };
  useSides(rows, id, change);
  return (
    <button
      className={`astra-setting ${needs ? "fixed" : ""}`}
      {...rows.row(id)}
      onClick={() => change(1)}
    >
      <div className="astra-setting-label">
        <FitText text={useNewGameText(label)} room={LABEL_ROOM} size={LETTERS} />
      </div>
      <Turner onTurn={change}>
        <FitText
          text={useNewGameText(sides[at]!.name)}
          room={VALUE_ROOM}
          size={LETTERS}
          held="center"
        />
      </Turner>
    </button>
  );
}
