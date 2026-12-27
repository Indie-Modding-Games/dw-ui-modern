import { useState } from "react";

const kept = new Map<string, unknown>();

export const keptOr = <Value>(name: string, initial: Value): Value =>
  kept.has(name) ? (kept.get(name) as Value) : initial;

/** A state that the menu finds as it was when it opens again. */
export function useKept<Value>(name: string, initial: Value): [Value, (value: Value) => void] {
  const [value, setValue] = useState(() => keptOr(name, initial));
  return [
    value,
    (next) => {
      kept.set(name, next);
      setValue(next);
    },
  ];
}
