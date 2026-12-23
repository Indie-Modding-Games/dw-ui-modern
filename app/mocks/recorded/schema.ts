import text from "../../host.schema.json";

export type Type = string | readonly [Type] | { readonly [field: string]: Type };

interface Command {
  args: Type;
  result: Type;
}

export interface Module {
  state?: Record<string, Type>;
  events?: Record<string, Type>;
  commands?: Record<string, Command>;
}

export const MODULES = text.modules as unknown as Record<string, Module>;

const NOTHING: Readonly<Record<string, unknown>> = { number: 0, string: "", boolean: false };

/** The host gives a record that may be missing as a list of at most one. */
function itemsOf(value: unknown): readonly unknown[] {
  if (Array.isArray(value)) return value;
  const record = typeof value === "object" && value !== null && Object.keys(value).length > 0;
  return record ? [value] : [];
}

/** A value the schema takes: what the recording lacks is empty, and what the schema lacks is left out. */
export function conform(type: Type, value: unknown): unknown {
  if (typeof type === "string") {
    const plain = type.replace("?", "");
    if (typeof value === plain) return value;
    // The host spells a value of any kind.
    if (plain === "string" && value !== undefined && value !== null) return String(value);
    return type === plain ? NOTHING[plain] : null;
  }
  if (Array.isArray(type)) {
    return itemsOf(value).map((item) => conform(type[0] as Type, item));
  }
  const given = (value ?? {}) as Record<string, unknown>;
  return Object.fromEntries(
    Object.entries(type).map(([field, inner]) => [field, conform(inner, given[field])]),
  );
}
