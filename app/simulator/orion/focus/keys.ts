import type { Focus } from "./focus";
import type { Direction } from "./spans";

const ARROWS: Readonly<Record<string, Direction>> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
};
/** The keys that are not for the text while one is written. */
const NOT_WRITTEN = ["ArrowUp", "ArrowDown", "Escape", "Tab"];
const PRESSES = ["Enter", " "];

/** The arrows go from entry to entry, and the other keys act on the one that has the focus. */
export function listenToKeys(focus: Focus): void {
  addEventListener("keydown", (event) => {
    const { key, repeat, shiftKey } = event;
    const writes = document.activeElement instanceof HTMLInputElement;
    if (writes && !NOT_WRITTEN.includes(key)) return;
    const direction = ARROWS[key];
    if (direction) focus.move(direction);
    else if (key === "Tab") focus.step(shiftKey);
    else if (PRESSES.includes(key) && !repeat) focus.entry?.click();
    else if (key === "Escape" && !repeat) focus.cancel();
    else if (!PRESSES.includes(key)) return;
    event.preventDefault();
  });
}
