import { useSetting } from "../../contract/game";
import { usePlaces } from "../../contract/places";

export interface Goal {
  text: string;
  done: number;
  goal: number;
}

export interface Medal {
  held: boolean;
  name: string;
  lines: string[];
  picture: string;
  added: boolean;
  /** The number of a medal the game can turn, -1 for one of a pack. */
  figure: number;
  secret: boolean;
  hint: string;
  goals: Goal[];
  tiers: Goal[];
}

const LINES = [0, 1, 2];

/** "kind=done/goal" joined by commas. */
function goalsOf(text: string, group: string): Goal[] {
  return [...text.matchAll(/(\w+)=(\d+)\/(\d+)/g)].map(([, name, done, goal]) => ({
    text: `collections.${group}.${name}`,
    done: Number(done),
    goal: Math.max(Number(goal), 1),
  }));
}

export function useMedals(): Medal[] {
  const count = useSetting("collections.medals.count") ?? 0;
  const held = (useSetting("collections.medals.held") ?? "").split(",");
  const names = usePlaces("collections.medal.<n>.name");
  const lines = usePlaces("collections.medal.<n>.line.<n>");
  const pictures = usePlaces("collections.medal.<n>.picture");
  const added = usePlaces("collections.medal.<n>.added");
  const figures = usePlaces("collections.medal.<n>.index");
  const hidden = usePlaces("collections.medal.<n>.hidden");
  const hints = usePlaces("collections.medal.<n>.hint");
  const progress = usePlaces("collections.medal.<n>.progress");
  const tiers = usePlaces("collections.medal.<n>.tiers");
  return Array.from({ length: count }, (_, index) => {
    const at = String(index);
    const mine = held[index] === "1";
    return {
      held: mine,
      name: names.text(at),
      lines: LINES.map((line) => lines.text(`${at}.${line}`)),
      picture: pictures.text(at),
      added: added.on(at),
      figure: figures.has(at) ? figures.number(at) : -1,
      secret: hidden.on(at) && !mine,
      hint: hints.text(at),
      goals: goalsOf(progress.text(at), "goal"),
      tiers: goalsOf(tiers.text(at), "tier"),
    };
  });
}
