export interface Choice {
  value: string;
  text: string;
}

export interface Group {
  label: string;
  choices: readonly Choice[];
}

export function make<Tag extends keyof HTMLElementTagNameMap>(
  tag: Tag,
  given: Partial<HTMLElementTagNameMap[Tag]> = {},
  ...children: (Node | string)[]
): HTMLElementTagNameMap[Tag] {
  const element = Object.assign(document.createElement(tag), given);
  element.append(...children);
  return element;
}

const optionOf = ({ value, text }: Choice): HTMLOptionElement => new Option(text, value);

/** A list to choose from, under its name. */
export function select(
  label: string,
  now: string,
  groups: readonly (Choice | Group)[],
  onChoose: (value: string) => void,
): HTMLElement {
  const list = make("select", { onchange: () => onChoose(list.value) });
  for (const entry of groups) {
    if ("value" in entry) list.append(optionOf(entry));
    else list.append(make("optgroup", { label: entry.label }, ...entry.choices.map(optionOf)));
  }
  list.value = now;
  return make("label", {}, label, list);
}

/** A few choices beside each other, one of them on. */
export function switcher(
  label: string,
  now: string,
  choices: readonly Choice[],
  onChoose: (value: string) => void,
): HTMLElement {
  const buttons = choices.map(({ value, text }) => {
    const button = make("button", { type: "button", onclick: () => onChoose(value) }, text);
    button.ariaPressed = String(value === now);
    return button;
  });
  const box = make("div", { className: "switcher" }, ...buttons);
  box.role = "group";
  box.ariaLabel = label;
  return make("div", { className: "field" }, make("span", {}, label), box);
}

/** Its label is for one that shows only a sign. */
export function button(text: string, onclick: () => void, label?: string): HTMLButtonElement {
  const made = make("button", { type: "button", onclick }, text);
  if (label !== undefined) Object.assign(made, { title: label, ariaLabel: label });
  return made;
}

export const row = (...children: Node[]): HTMLElement =>
  make("div", { className: "row" }, ...children);
