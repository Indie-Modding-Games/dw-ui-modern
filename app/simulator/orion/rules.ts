import { bridge } from "./bridge";

interface Rule {
  selector: string;
}

/** The class that the element itself must have, of a selector without brackets. */
const ITS_CLASS = /^[^(]*(?:^|[\s>+~])[^\s>+~.:]*\.([\w-]+)[^\s>+~]*$/;

const classes = new WeakMap<Rule, string | null>();
const known = new WeakMap<readonly Rule[], Map<string, readonly Rule[]>>();

function classOf(rule: Rule): string | null {
  let found = classes.get(rule);
  if (found === undefined) {
    found = rule.selector.includes("(") ? null : (ITS_CLASS.exec(rule.selector)?.[1] ?? null);
    classes.set(rule, found);
  }
  return found;
}

/** The rules that an element of these classes may match, in their order. Orion's DOM mode tries every rule on every
 * element of each frame, which takes most of the time of a new scene. */
function rulesFor<Kind extends Rule>(
  rules: readonly Kind[],
  { classList, className }: Element,
): readonly Kind[] {
  const lists = (known.get(rules) ?? new Map()) as Map<string, readonly Kind[]>;
  known.set(rules, lists);
  const before = lists.get(className);
  if (before) return before;
  const found = rules.filter((rule) => {
    const its = classOf(rule);
    return its === null || classList.contains(its);
  });
  lists.set(className, found);
  return found;
}

export function fewerRules(): void {
  bridge.__simulatorRules = rulesFor;
}
