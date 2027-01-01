import type { SendName } from "../../names";

/** What the options can do that is no option. */
export interface QuickAction {
  id: string;
  text: string;
  help: string;
  name: SendName;
}

const QUIT: QuickAction = {
  id: "options-quit",
  text: "pause_menu.quit",
  help: "pause_menu.help.quit",
  name: "quit",
};
export const GAME_ACTIONS: readonly QuickAction[] = [
  {
    id: "options-save",
    text: "pause_menu.quick_save",
    help: "pause_menu.help.quick_save",
    name: "quick_save",
  },
  {
    id: "options-to-title",
    text: "pause_menu.to_title",
    help: "pause_menu.help.to_title",
    name: "to_title",
  },
  QUIT,
];
export const TITLE_ACTIONS: readonly QuickAction[] = [
  { ...QUIT, help: "pause_menu.help.quit_title" },
];
export const FOOT = ["options-reset", "options-back"] as const;
export const FOOT_HELP: Record<string, string> = {
  "options-reset": "pause_menu.help.options_reset",
  "options-back": "pause_menu.help.options_back",
};
