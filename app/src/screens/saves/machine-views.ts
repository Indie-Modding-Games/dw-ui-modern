import { useSetting } from "../../contract/game";

export const SAVE_MACHINE_VIEWS = [
  "register",
  "slots",
  "confirm_register",
  "no_slot",
  "in_training",
  "save_question",
  "save_dialog",
  "devolve",
  "rite",
  "intro",
] as const;

export type MachineView = (typeof SAVE_MACHINE_VIEWS)[number];

const HEADED: readonly MachineView[] = ["register", "slots", "confirm_register", "devolve", "rite"];
const ASKING: readonly MachineView[] = [
  "register",
  "confirm_register",
  "save_question",
  "devolve",
  "rite",
];
/** Questions that start on the answer that changes nothing. */
const CAREFUL: readonly MachineView[] = ["devolve", "rite", "save_dialog"];

export interface MachineState {
  view: MachineView | null;
  headed: boolean;
  /** Whether it waits for a yes or a no, and not only for the player to go on. */
  asking: boolean;
  startsOnNo: boolean;
}

export function useMachineState(): MachineState {
  const shown = useSetting("save_machine.view");
  const question = useSetting("save_machine.dialog_question") === true;
  const onYes = useSetting("save_machine.dialog_start_on_yes") === true;
  const view = SAVE_MACHINE_VIEWS.find((one) => one === shown) ?? null;
  return {
    view,
    headed: view !== null && HEADED.includes(view),
    asking: view !== null && (ASKING.includes(view) || (view === "save_dialog" && question)),
    startsOnNo: view !== null && CAREFUL.includes(view) && !(view === "save_dialog" && onYes),
  };
}
