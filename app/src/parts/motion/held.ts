import { useSyncExternalStore } from "react";

/** What a screen still shows of before, or shows on its way to what is true, by name. */
export class Held {
  readonly #values = new Map<string, unknown>();
  readonly #listeners = new Set<() => void>();

  readonly subscribe = (listener: () => void): (() => void) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };

  get<Value>(name: string): Value | undefined {
    return this.#values.get(name) as Value | undefined;
  }

  set(name: string, value: unknown): void {
    if (this.#values.get(name) === value) return;
    if (value === undefined) this.#values.delete(name);
    else this.#values.set(name, value);
    for (const listener of [...this.#listeners]) listener();
  }
}

export function useHeld<Value>(held: Held, name: string): Value | undefined {
  return useSyncExternalStore(held.subscribe, () => held.get<Value>(name));
}
