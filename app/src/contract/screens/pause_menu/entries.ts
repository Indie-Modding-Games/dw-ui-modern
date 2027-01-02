import { openScreen, send, useSetting } from "../../game";
import { useQuery } from "../../query";

const FISHING_READY = 2;

/** A line of the pause menu. */
export interface PageEntry {
  id: string;
  /** It does something to the partner or here; the others open a window. */
  acts?: boolean;
  text: string;
  choose: () => void;
  disabled?: boolean;
  hidden?: boolean;
}

export type ReturnEntry = "items" | "partner";
let opener: ReturnEntry = "items";

/** The entry the menu opens on from now on: the window it comes back from. */
export const returnTo = (entry: ReturnEntry): void => {
  opener = entry;
};
export const firstEntry = (): ReturnEntry => opener;

/** What the pause menu offers now, in the order of the game. */
export function useEntries(openPlayer: () => void): PageEntry[] {
  const canSleep = useSetting("pause_menu.sleep_enabled") === true;
  const canPraise = useSetting("pause_menu.praise_enabled") !== false;
  const fishing = useSetting("pause_menu.fishing") ?? 0;
  const carer = useQuery("carer.state")?.kit === true;
  const notebook = useSetting("notebook.owned") === true;
  const entries: PageEntry[] = [
    { id: "items", text: "pause_menu.items", choose: () => send("open_partner_menu", "items") },
    {
      id: "partner",
      text: "pause_menu.partner",
      choose: () => send("open_partner_menu", "status"),
    },
    { id: "player", text: "pause_menu.player", choose: openPlayer },
    {
      id: "praise",
      acts: true,
      text: "pause_menu.praise",
      choose: () => send("praise"),
      disabled: !canPraise,
    },
    {
      id: "scold",
      acts: true,
      text: "pause_menu.scold",
      choose: () => send("scold"),
      disabled: !canPraise,
    },
    {
      id: "sleep",
      acts: true,
      text: "pause_menu.sleep",
      choose: () => send("sleep"),
      disabled: !canSleep,
    },
    {
      id: "carer",
      text: "pause_menu.carer",
      choose: () => openScreen("care_achievements"),
      hidden: !carer,
    },
    { id: "calendar", text: "calendar.title", choose: () => openScreen("calendar") },
    {
      id: "notebook",
      text: "notebook.title",
      choose: () => openScreen("notebook"),
      hidden: !notebook,
    },
    {
      id: "fish",
      acts: true,
      text: "pause_menu.fish",
      choose: () => send("fish"),
      disabled: fishing !== FISHING_READY,
      hidden: fishing === 0,
    },
  ];
  return entries.filter((entry) => !entry.hidden);
}
