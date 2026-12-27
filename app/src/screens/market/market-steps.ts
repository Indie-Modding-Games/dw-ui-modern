import { isTab, press } from "./market";

/** The views of the cards a purchase gave. */
const GIVEN = ["opened", "haul"];

/** What the shop calls the steps it takes. */
const ACTIONS: Readonly<Record<string, string>> = {
  up: "up",
  down: "down",
  left: "left",
  right: "right",
  confirm: "confirm",
  cancel: "cancel",
  menu: "menu",
  card_look: "view",
  card_redraw: "all",
  tab_previous: "tab_previous",
  tab_next: "tab_next",
};

function actionOf(step: string, view: string): string | undefined {
  if (step === "menu" && GIVEN.includes(view)) return "deck";
  if (step === "menu" && view !== "opening") return "all";
  if (step === "card_redraw" && isTab(view)) return undefined;
  return ACTIONS[step];
}

/** Asks the shop for what a step means in the view. */
export function pressStep(step: string, view: string) {
  const action = actionOf(step, view);
  if (action) press(action);
}
