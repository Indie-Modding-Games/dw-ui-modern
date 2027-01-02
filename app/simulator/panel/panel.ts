import type { Viewer } from "../simulation/viewer";
import type { View } from "../view/view";
import { CONTROLS } from "./controls";
import sheet from "./panel.css?raw";
import { button, make } from "./parts";
import { spokenFor } from "../content/languages";
import { type Words, WORDS } from "./words";

const KEY = "F2";

/** The control of the simulation, beside the game's screens and apart from them. */
class Panel {
  readonly #viewer: Viewer;
  readonly #toggle = make("button", { className: "toggle", type: "button", textContent: "⚙" });
  readonly #box = make("section", { className: "panel", hidden: true });

  constructor(body: HTMLElement, viewer: Viewer) {
    this.#viewer = viewer;
    this.#toggle.onclick = () => this.#open(true);
    const host = make("div");
    host.attachShadow({ mode: "open" });
    host.shadowRoot!.append(make("style", { textContent: sheet }), this.#toggle, this.#box);
    this.#listen(host);
    body.append(host);
    viewer.follow((view) => this.#draw(view));
  }

  #listen(host: HTMLElement): void {
    // The keys pressed here are not for the game.
    host.addEventListener("keydown", (event) => {
      if (event.key === "Escape") this.#open(false);
      if (event.key !== KEY) event.stopPropagation();
    });
    addEventListener("keydown", (event) => {
      if (event.key !== KEY) return;
      event.preventDefault();
      this.#open(this.#toggle.hidden === false);
    });
  }

  #open(open: boolean): void {
    this.#box.hidden = !open;
    this.#toggle.hidden = open;
    if (open) this.#box.querySelector("select")?.focus();
    else this.#toggle.blur();
  }

  /** Draws all of it again, with the focus on the control that had it. */
  #draw(view: View): void {
    const words = WORDS[spokenFor(view.language)];
    Object.assign(this.#toggle, { title: words.toggle, ariaLabel: words.toggle });
    this.#box.ariaLabel = words.title;
    const at = this.#fields().indexOf(this.#focused!);
    const drawing = {
      view,
      words,
      change: (change: Partial<View>) => this.#viewer.change(change),
      restart: () => this.#viewer.restart(),
    };
    this.#box.replaceChildren(this.#header(words), ...CONTROLS.map((control) => control(drawing)));
    this.#fields()[at]?.focus();
  }

  #fields(): HTMLElement[] {
    return [...this.#box.querySelectorAll<HTMLElement>("button, select, input")];
  }

  get #focused(): HTMLElement | null {
    return (this.#box.getRootNode() as ShadowRoot).activeElement as HTMLElement | null;
  }

  #header(words: Words): HTMLElement {
    const close = button("✕", () => this.#open(false), words.close);
    return make("header", {}, make("h1", {}, words.title), close);
  }
}

export const addPanel = (body: HTMLElement, viewer: Viewer): void => void new Panel(body, viewer);
