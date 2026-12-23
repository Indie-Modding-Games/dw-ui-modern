import { useMemo } from "react";
import { useSetting } from "./game";
import type { SettingName, SettingValue } from "./names";

export type PlacedName = {
  [Name in SettingName]: NonNullable<SettingValue<Name>> extends readonly { at: string }[]
    ? Name
    : never;
}[SettingName];

/** The values of a setting with places in its name; "0.label" is a place of "a.<n>.<id>". */
export class Places {
  readonly #values: ReadonlyMap<string, string>;

  constructor(rows: readonly { at: string; value: unknown }[]) {
    this.#values = new Map(rows.map(({ at, value }) => [at, String(value ?? "")]));
  }

  has(at: string): boolean {
    return this.#values.has(at);
  }

  text(at: string): string {
    return this.#values.get(at) ?? "";
  }

  number(at: string): number {
    return Number(this.text(at)) || 0;
  }

  on(at: string): boolean {
    return this.text(at) === "true";
  }

  /** How many rows there are, for a setting whose places start with the row. */
  get rows(): number {
    let most = -1;
    for (const at of this.#values.keys()) most = Math.max(most, Number.parseInt(at, 10));
    return most + 1;
  }
}

export function usePlaces(name: PlacedName): Places {
  const rows = useSetting(name) as readonly { at: string; value: unknown }[] | undefined;
  return useMemo(() => new Places(rows ?? []), [rows]);
}
