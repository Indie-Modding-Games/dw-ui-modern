import { useEffect, useState } from "react";
import { act, useStep } from "../../contract/game";
import type { GameEvent } from "../../contract/names";
import { useQuery } from "../../contract/query";
import { type RowFocus, useRows } from "../../parts/use-rows";
import { type BarRoom, useBarRoom } from "./bar-room";
import { type Command, groupsOf, isStance, openingWalk, QUICK_KEYS } from "./commands";

export const STATE_EVENTS: readonly GameEvent[] = ["battle.phase", "battle.speed", "bag.changed"];
const INTRO_EVENTS: readonly GameEvent[] = ["battle.phase"];
const BAG = "bag";

export interface Orders {
  commands: readonly Command[];
  bag: { available: boolean };
  /** The focus and the click of a command's button, and of the bag's. */
  button: (command: Command) => RowFocus & { onClick: () => void };
  bagButton: RowFocus & { onClick: () => void };
  /** What the bar of a battle of orders leaves free. */
  room: BarRoom;
  /** The command that has the focus. */
  focused: Command | undefined;
}

/** Left and right go along the bar in its order and round it, whatever stands above what. */
function barWalk(commands: readonly Command[], bag: boolean): string[] {
  const { stances, others, techniques, flee } = groupsOf(commands);
  const ids = (some: readonly Command[]) => some.map(({ command }) => String(command));
  return [
    ...ids([...stances, ...others, ...techniques]),
    ...(bag ? [BAG] : []),
    ...ids(flee ? [flee] : []),
  ];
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
  const start = String(first?.command ?? BAG);
  const here = state?.bag.open !== true;
  const [walked, setWalked] = useState(start);
  const { row, focus, leave, focused } = useRows(folder ? walked : start, here);
  const room = useBarRoom(commands);
  const walk = picking ? openingWalk(commands) : barWalk(commands, room.bag);
  const placed = walk.includes(walked);
  useEffect(() => {
    if (!folder) return;
    if (placed) focus(walked);
    else setWalked(start);
  }, [folder, placed, walked, here]);
  // An empty bag takes no focus, so the order would keep its own under it.
  useEffect(() => {
    if (!here) leave();
  }, [here]);
  // The bar of a battle of orders is walked here, so nothing else in it can take the focus.
  const place = (id: string) => {
    const own = row(id);
    if (!folder) return own;
    const tabIndex = id === walked ? own.tabIndex : -1;
    return { ...own, tabIndex, onPointerEnter: () => setWalked(id) };
  };

  const give = (command: Command) => {
    if (command.available && (fighting || (picking && isStance(command)))) {
      act("battle.command", command.command);
    }
  };
  const press = (id: string, then: () => void) => () => {
    setWalked(id);
    if (charging) act("battle.charge");
    else then();
  };
  const openBag = () => {
    if (fighting) act("battle.open_bag");
  };
  useStep((key) => {
    if (key === "menu") openBag();
    const way = key === "right" ? 1 : key === "left" ? -1 : 0;
    if (folder && way !== 0 && here && (fighting || picking)) {
      setWalked(walk[(walk.indexOf(walked) + way + walk.length) % walk.length] ?? start);
    }
    const quick = commands.find(({ command }) => QUICK_KEYS[command] === key);
    // Without a Folder there are no stances: their keys only walk the bar.
    if (quick && (folder || !isStance(quick))) give(quick);
  });

  return {
    commands,
    room,
    bag: { available: state?.bag.available === true },
    button: (command) => {
      const own = place(String(command.command));
      const reached = !picking || isStance(command);
      return {
        ...own,
        tabIndex: reached ? own.tabIndex : -1,
        onClick: press(String(command.command), () => give(command)),
      };
    },
    bagButton: { ...place(BAG), onClick: press(BAG, openBag) },
    focused: commands.find(({ command }) => String(command) === focused),
  };
}
