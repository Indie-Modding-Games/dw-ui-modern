export type Notify = () => void;

/** Values asked of the game, kept for every component that reads the same one. */
export class AnswerStore<Value> {
  readonly #values = new Map<string, Value>();
  readonly #listeners = new Map<string, Set<Notify>>();

  get(key: string): Value | undefined {
    return this.#values.get(key);
  }

  set(key: string, value: Value): void {
    if (this.#values.get(key) === value) return;
    this.#values.set(key, value);
    for (const notify of this.#listeners.get(key) ?? []) notify();
  }

  /** Whether `notify` is the first to listen to the key. */
  listen(key: string, notify: Notify): boolean {
    const known = this.#listeners.get(key);
    if (known) {
      known.add(notify);
      return known.size === 1;
    }
    this.#listeners.set(key, new Set([notify]));
    return true;
  }

  /** Whether nobody listens to the key any more. */
  leave(key: string, notify: Notify): boolean {
    const known = this.#listeners.get(key);
    known?.delete(notify);
    return !known || known.size === 0;
  }
}
