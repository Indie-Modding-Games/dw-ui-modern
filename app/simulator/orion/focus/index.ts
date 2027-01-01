import { bridge } from "../bridge";
import { takesFocus } from "./entries";
import { Focus, type FocusRoot } from "./focus";
import { listenToKeys } from "./keys";

/** Orion's DOM mode gives a place in pixels of the page, and the screens want it in dp. */
function placeInDp(scale: () => number): void {
  const dispatch = bridge.__orionDispatch!;
  bridge.__orionDispatch = (id, type, x, y, value) =>
    dispatch(id, type, x / scale(), y / scale(), value);
}

/** The browser would press an entry that is disabled for the game only. */
function stopDisabled(event: Event): void {
  if ((event.target as Element).closest("[data-disabled]")) event.stopImmediatePropagation();
}

/** Hands Orion the focus and the keys. Call it once Orion draws. */
export function followFocus(root: FocusRoot): void {
  placeInDp(root.scale);
  const focus = new Focus(root);
  // The element may have no style yet: it takes the focus after the frame that brought it.
  bridge.__simulatorFocus = (node) =>
    queueMicrotask(() => {
      if (node instanceof HTMLElement) focus.give(takesFocus(node) ? node : undefined);
      else focus.entry?.blur();
    });
  for (const type of ["focus", "blur"]) {
    root.element.addEventListener(type, ({ target }) => focus.tell(target as Element, type), true);
  }
  root.element.addEventListener("click", stopDisabled, true);
  listenToKeys(focus);
}
