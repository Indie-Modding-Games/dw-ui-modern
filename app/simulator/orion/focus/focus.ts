import { bridge } from "../bridge";
import { entriesOf, next, takesFocus } from "./entries";
import { bringIntoView } from "./scroll";
import type { Direction } from "./spans";

/** What the focus needs of the page. */
export interface FocusRoot {
  element: HTMLElement;
  /** The id that Orion gives an element. */
  idOf: (node: Node) => number | undefined;
  /** How many pixels of the page a dp takes. */
  scale: () => number;
}

/** The focus as Orion's core has it (orion-core's focus.rs), over the browser's own. */
export class Focus {
  readonly #root: FocusRoot;

  constructor(root: FocusRoot) {
    this.#root = root;
  }

  get entry(): HTMLElement | undefined {
    const element = document.activeElement;
    const isEntry =
      element instanceof HTMLElement && this.#root.element.contains(element) && takesFocus(element);
    return isEntry ? element : undefined;
  }

  give(element: HTMLElement | undefined): void {
    if (!element) return;
    element.focus({ preventScroll: true });
    bringIntoView(this.#root.element, element, this.#root.scale());
  }

  /** To the nearest entry that way, or to the first one when none has it. */
  move(direction: Direction): void {
    const { element: root } = this.#root;
    const from = this.entry;
    this.give(from ? next(root, from, direction) : entriesOf(root)[0]);
  }

  /** To the next entry of the page, or to the one before. */
  step(back: boolean): void {
    const entries = entriesOf(this.#root.element);
    const at = entries.indexOf(this.entry!);
    this.give(entries.at((at + (back ? -1 : 1)) % entries.length));
  }

  cancel(): void {
    this.tell(this.entry ?? this.#root.element, "cancel");
  }

  /** Tells Orion of something that happened to an element, at its middle. */
  tell(element: Element, type: string): void {
    const id = this.#root.idOf(element);
    if (id === undefined) return;
    const box = element.getBoundingClientRect();
    const origin = this.#root.element.getBoundingClientRect();
    const [x, y] = [box.x + box.width / 2 - origin.x, box.y + box.height / 2 - origin.y];
    bridge.__orionDispatch!(id, type, x, y);
  }
}
