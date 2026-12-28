import type { PerSkin } from "../../../skins/use-skin";

export type Tab = "player" | "chart" | "medals" | "card" | "city" | "perks";

/** What takes the steps: the row of tabs, the cursor of the tab, or what it opened. */
export type Mode = "tabs" | "cursor" | "opened";

export interface TabProps {
  mode: Mode;
  onMode: (mode: Mode) => void;
}

interface PlayerLook {
  tabs: readonly Tab[];
  city: string;
  /** Their keys step the tabs from anywhere, and the way back is one more tab. */
  keys: boolean;
  /** The medals are part of the profile. */
  shelf: boolean;
}

export const PLAYER_LOOK: PerSkin<PlayerLook> = {
  pixel: {
    tabs: ["player", "chart", "medals", "card", "city"],
    city: "pause_menu.player_tab_city",
    keys: false,
    shelf: false,
  },
  astra: {
    tabs: ["player", "chart", "card", "city"],
    city: "pause_menu.player_tab_prosperity",
    keys: true,
    shelf: true,
  },
};

/** A place moved within a list, which it does not leave. */
export const clamped = (to: number, count: number): number => Math.max(0, Math.min(to, count - 1));
