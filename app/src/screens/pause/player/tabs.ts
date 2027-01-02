export type Tab = "player" | "chart" | "medals" | "card" | "city" | "perks";

/** What takes the steps: the row of tabs, the cursor of the tab, or what it opened. */
export type Mode = "tabs" | "cursor" | "opened";

export interface TabProps {
  mode: Mode;
  onMode: (mode: Mode) => void;
}

/** A place moved within a list, which it does not leave. */
export const clamped = (to: number, count: number): number => Math.max(0, Math.min(to, count - 1));
