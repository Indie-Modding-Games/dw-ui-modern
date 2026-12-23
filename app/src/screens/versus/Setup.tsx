import { act } from "../../contract/game";
import type { Answer } from "../../contract/names";
import { useQuery } from "../../contract/query";
import { useText } from "../../contract/text";
import { CursorRow } from "../../parts/CursorRow";
import { ValueArrow } from "../../parts/ValueArrow";

export type State = Answer<"versus.state">;
export interface StepProps {
  state: State;
}

export const pick = (row: number) => act("versus.pick", row);
const MENU = ["versus.menu.host", "versus.menu.join", "common.back"];

function MenuRow({ text, row, state }: StepProps & { text: string; row: number }) {
  return (
    <CursorRow at={state.cursor === row} onChoose={() => pick(row)}>
      {useText(text)}
    </CursorRow>
  );
}

export function Menu({ state }: StepProps) {
  return (
    <>
      {MENU.map((text, row) => (
        <MenuRow key={text} text={text} row={row} state={state} />
      ))}
      <p className="versus-about">{useText("versus.menu.about")}</p>
    </>
  );
}

/** Takes the game's cursor to a row and changes its value. */
function changeRow(cursor: number, row: number, direction: "left" | "right"): void {
  const way = cursor < row ? "down" : "up";
  for (let left = Math.abs(row - cursor); left > 0; left -= 1) act("versus.step", way);
  act("versus.step", direction);
}

interface ValueRowProps extends StepProps {
  label: string;
  value: string;
  row: number;
}

function ValueRow({ label, value, row, state }: ValueRowProps) {
  const change = (direction: "left" | "right") => () => changeRow(state.cursor, row, direction);
  return (
    <CursorRow look="versus-value" at={state.cursor === row} onChoose={() => undefined}>
      <span className="versus-value-label">{useText(label)}</span>
      <ValueArrow to="left" onPress={change("left")} />
      <span className="versus-value-text">{value}</span>
      <ValueArrow to="right" onPress={change("right")} />
    </CursorRow>
  );
}

export function HostSetup({ state }: StepProps) {
  const setup = useQuery("versus.setup");
  const count = state.battles;
  const length = `versus.host_setup.${count === 1 ? "battle" : "battles"}`;
  const battles = useText(length, { count });
  const arena = useText(setup ? `versus.arena.${setup.arena}` : "");
  return (
    <>
      <p>{useText("versus.host_setup.question")}</p>
      <ValueRow label="versus.host_setup.series" value={battles} row={0} state={state} />
      {setup && setup.arenas > 1 && (
        <ValueRow label="versus.host_setup.arena" value={arena} row={1} state={state} />
      )}
      <p className="versus-about">{useText("versus.host_setup.hint")}</p>
    </>
  );
}
