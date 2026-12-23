import { act, useStep } from "../../contract/game";
import type { GameEvent } from "../../contract/names";
import { useQuery } from "../../contract/query";
import { type RowFocus, useRows } from "../../parts/use-rows";
import { type Command, isStance, QUICK_KEYS } from "./commands";

export const STATE_EVENTS: readonly GameEvent[] = ["battle.phase", "battle.speed", "bag.changed"];
const INTRO_EVENTS: readonly GameEvent[] = ["battle.phase"];
const BAG = "bag";

export interface Orders {
  commands: readonly Command[];
  bag: { available: boolean };
  /** The focus and the click of a command's button, and of the bag's. */
  button: (command: Command) => RowFocus & { onClick: () => void };
  bagButton: RowFocus & { onClick: () => void };
  /** The command that has the focus. */
  focused: Command | undefined;
}

/** The commands the player can give, and what gives them: the buttons, or a key of their own. */
export function useOrders(): Orders {
  const state = useQuery("battle.state", STATE_EVENTS);
  const commands = useQuery("battle.commands", INTRO_EVENTS) ?? [];
  const charging = useQuery("battle.finisher")?.charging === true;
  const folder = useQuery("battle.folder")?.active === true;
  const step = useQuery("battle.intro", INTRO_EVENTS)?.step;
  const phase = state?.phase ?? "";
  const picking = phase === "intro" && folder && step !== "anger";
  const fighting = phase === "fight";
  const first = commands.find(({ current }) => current) ?? commands[0];
  const { row, focused } = useRows(String(first?.command ?? BAG), state?.bag.open !== true);

  const give = (command: Command) => {
    if (command.available && (fighting || (picking && isStance(command)))) {
      act("battle.command", command.command);
    }
  };
  const press = (then: () => void) => () => {
    if (charging) act("battle.charge");
    else then();
  };
  const openBag = () => {
    if (fighting) act("battle.open_bag");
  };
  useStep((key) => {
    if (key === "menu") openBag();
    const quick = commands.find(({ command }) => QUICK_KEYS[command] === key);
    if (quick) give(quick);
  });

  return {
    commands,
    bag: { available: state?.bag.available === true },
    button: (command) => {
      const focus = row(String(command.command));
      const reached = !picking || isStance(command);
      return {
        ...focus,
        tabIndex: reached ? focus.tabIndex : -1,
        onClick: press(() => give(command)),
      };
    },
    bagButton: { ...row(BAG), onClick: press(openBag) },
    focused: commands.find(({ command }) => String(command) === focused),
  };
}
