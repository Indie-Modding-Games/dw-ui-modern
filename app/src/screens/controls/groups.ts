import type { Ring } from "../../parts/use-ring";

export const SIDES = ["keyboard", "gamepad"] as const;
export type Side = (typeof SIDES)[number];

export interface Group {
  name: string;
  actions: readonly string[];
}

/** The groups of `movement/move_up movement/move_down menus/confirm`, in its order. */
export function groupsOf(rows: string): Group[] {
  const groups: { name: string; actions: string[] }[] = [];
  for (const row of rows.split(" ").filter(Boolean)) {
    const [name, action] = row.split("/");
    if (groups.at(-1)?.name !== name) groups.push({ name, actions: [] });
    groups.at(-1)!.actions.push(action);
  }
  return groups;
}

export const RESET = "reset";
export const RESET_ALL = "reset_all";
export const BACK = "back";
export const cellId = (action: string, column: string): string => `${action}/${column}`;

/** The cells of a row, from the left. */
const cellsOf = (action: string, changed: ReadonlySet<string>): string[] =>
  [...SIDES, ...(changed.has(action) ? [RESET] : [])].map((column) => cellId(action, column));

/**
 * Where each step leads: a column keeps to itself, one that a row lacks gives way to the one
 * before it, and Back is over the first row and under the last.
 */
export function ringOf(actions: readonly string[], changed: ReadonlySet<string>, all: boolean) {
  const steps: Record<"up" | "down" | "left" | "right", Record<string, string>> = {
    up: {},
    down: {},
    left: {},
    right: {},
  };
  const rows = actions.map((action) => cellsOf(action, changed));
  rows.forEach((cells, at) =>
    cells.forEach((cell, column) => {
      const near = (row: string[] | undefined) => row?.[Math.min(column, row.length - 1)] ?? BACK;
      steps.up[cell] = near(rows[at - 1]);
      steps.down[cell] = near(rows[at + 1]);
      steps.left[cell] = cells[Math.max(0, column - 1)];
      steps.right[cell] = cells[Math.min(cells.length - 1, column + 1)];
    }),
  );
  for (const foot of [RESET_ALL, BACK]) {
    const other = all && foot === BACK ? RESET_ALL : BACK;
    steps.up[foot] = rows.at(-1)?.[0] ?? BACK;
    steps.down[foot] = rows[0]?.[0] ?? BACK;
    steps.left[foot] = other;
    steps.right[foot] = other;
  }
  return steps satisfies Ring;
}
