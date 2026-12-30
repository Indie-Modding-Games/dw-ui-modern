import type { ScreenName } from "../../src/contract/names";
import { SKINS } from "../../src/skins/skins";
import type { SkinId } from "../../src/skins/ids";
import { cutFrom, type Pad, PADS, sizeFrom, sizeText, type View } from "../view/address";
import type { Language } from "../content/languages";
import { GROUPS, sceneOf, type SceneId, SCENES } from "../scenes";
import { SCREEN_NAMES } from "../content/screens";
import type { Simulation } from "../simulation/simulation";
import sheet from "./panel.css?raw";
import { type Choice, type Group, make, select, switcher } from "./parts";
import { type Words, WORDS } from "./words";

const KEY = "F2";
const COPIED_MS = 1500;
const SIZES = ["960x720", "1280x720", "1600x720", "1920x1080", "2560x1080", "812x375", "390x844"];
const LANGUAGE_NAMES: Readonly<Record<Language, string>> = { en: "English", es: "Español" };

/** The control of the simulation, beside the game's screens and apart from them. */
class Panel {
  readonly #simulation: Simulation;
  readonly #toggle = make("button", { className: "toggle", type: "button", textContent: "⚙" });
  readonly #box = make("section", { className: "panel", hidden: true });

  constructor(body: HTMLElement, simulation: Simulation) {
    this.#simulation = simulation;
    this.#toggle.onclick = () => this.#open(true);
    const host = make("div");
    host.attachShadow({ mode: "open" });
    host.shadowRoot!.append(make("style", { textContent: sheet }), this.#toggle, this.#box);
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
    body.append(host);
    simulation.follow((view) => this.#draw(view));
  }

  #open(open: boolean): void {
    this.#box.hidden = !open;
    this.#toggle.hidden = open;
    if (open) this.#box.querySelector("select")?.focus();
    else this.#toggle.blur();
  }

  /** Draws all of it again, with the focus on the control that had it. */
  #draw(view: View): void {
    const words = WORDS[view.language];
    this.#toggle.title = words.toggle;
    this.#toggle.ariaLabel = words.toggle;
    const controls = () => [...this.#box.querySelectorAll<HTMLElement>("button, select, input")];
    const root = this.#box.getRootNode() as ShadowRoot;
    const at = controls().indexOf(root.activeElement as HTMLElement);
    this.#box.ariaLabel = words.title;
    this.#box.replaceChildren(
      this.#header(words),
      this.#scenes(view, words),
      this.#steps(view, words),
      this.#skins(view, words),
      this.#languages(view, words),
      this.#screens(view, words),
      this.#pads(view, words),
      this.#sizes(view, words),
      this.#cut(view, words),
      this.#actions(words),
    );
    controls()[at]?.focus();
  }

  #header(words: Words): HTMLElement {
    const close = make("button", { type: "button", onclick: () => this.#open(false) }, "✕");
    close.ariaLabel = words.close;
    return make("header", {}, make("h1", {}, words.title), close);
  }

  #scenes({ scene, language }: View, words: Words): HTMLElement {
    const groups: Group[] = GROUPS.map(({ id, name }) => ({
      label: name[language],
      choices: SCENES.filter(({ group }) => group === id).map((each) => ({
        value: each.id,
        text: each.name[language],
      })),
    }));
    return select(words.scene, scene, groups, (value) =>
      this.#simulation.change({ scene: value as SceneId }),
    );
  }

  #steps({ scene }: View, words: Words): HTMLElement {
    const at = SCENES.findIndex(({ id }) => id === scene);
    const step = (by: number, sign: string, label: string) => {
      const to = SCENES.at((at + by) % SCENES.length)!.id;
      const onclick = () => void this.#simulation.change({ scene: to });
      const button = make("button", { type: "button", title: label, onclick }, sign);
      button.ariaLabel = label;
      return button;
    };
    return make(
      "div",
      { className: "row" },
      step(-1, "←", words.previous),
      step(1, "→", words.next),
    );
  }

  #skins({ skin }: View, words: Words): HTMLElement {
    const choices = SKINS.map(({ id, name }) => ({ value: id, text: name }));
    return switcher(words.skin, skin, choices, (value) =>
      this.#simulation.change({ skin: value as SkinId }),
    );
  }

  #languages({ language }: View, words: Words): HTMLElement {
    const choices = Object.entries(LANGUAGE_NAMES).map(([value, text]) => ({ value, text }));
    return switcher(words.language, language, choices, (value) =>
      this.#simulation.change({ language: value as Language }),
    );
  }

  #screens({ scene, open }: View, words: Words): HTMLElement {
    const known = new Set<ScreenName>(sceneOf(scene).open);
    const choiceOf = (name: ScreenName): Choice => ({ value: name, text: name });
    const groups = [
      { value: "", text: words.ofScene },
      { label: words.withData, choices: SCREEN_NAMES.filter((n) => known.has(n)).map(choiceOf) },
      {
        label: words.withoutData,
        choices: SCREEN_NAMES.filter((n) => !known.has(n)).map(choiceOf),
      },
    ];
    return select(words.screen, open?.at(-1) ?? "", groups, (value) =>
      this.#simulation.change({ open: value ? [value as ScreenName] : undefined }),
    );
  }

  #pads({ pad }: View, words: Words): HTMLElement {
    const choices = [
      { value: "", text: words.keyboard },
      ...PADS.map((value) => ({ value, text: words[value] })),
    ];
    return select(words.controls, pad, choices, (value) =>
      this.#simulation.change({ pad: value as Pad }),
    );
  }

  #sizes({ size }: View, words: Words): HTMLElement {
    const now = sizeText(size);
    const known = now && !SIZES.includes(now) ? [now, ...SIZES] : SIZES;
    const choices = [
      { value: "", text: words.wholePage },
      ...known.map((value) => ({ value, text: value.replace("x", " × ") })),
    ];
    return select(words.size, now, choices, (value) =>
      this.#simulation.change({ size: sizeFrom(value) }),
    );
  }

  #cut({ cut }: View, words: Words): HTMLElement {
    const field = make("input", {
      value: cut.join(","),
      onchange: () => this.#simulation.change({ cut: cutFrom(field.value) }),
    });
    return make("label", {}, words.cut, field);
  }

  #actions(words: Words): HTMLElement {
    const copy = make("button", { type: "button" }, words.copy);
    copy.onclick = async () => {
      await navigator.clipboard.writeText(location.href);
      copy.textContent = words.copied;
      setTimeout(() => (copy.textContent = words.copy), COPIED_MS);
    };
    const onclick = () => void this.#simulation.restart();
    return make(
      "div",
      { className: "row" },
      make("button", { type: "button", onclick }, words.restart),
      copy,
    );
  }
}

export const addPanel = (body: HTMLElement, simulation: Simulation): void =>
  void new Panel(body, simulation);
