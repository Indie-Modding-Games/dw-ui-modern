import { useSetting } from "../../contract/game";
import { usePlaces } from "../../contract/places";
import { usePages, type Pages } from "../../parts/use-pages";
import { useDeveloperOptions } from "../pause/use-developer-options";
import { type DevEntry, type DevPage, ENTRIES, isList, isPaged, LIST_LINES } from "./dev-pages";

const PAGE_SIZE = 8;

function useListed(page: DevPage, amount: number): { pages: Pages; entries: DevEntry[] } {
  const counts = usePlaces("dev_menu.<id>.count");
  const ids = usePlaces("dev_menu.<id>.<n>.id");
  const names = usePlaces("dev_menu.<id>.<n>.name");
  const forms = usePlaces("dev_menu.<id>.<n>.form");
  const numbers = usePlaces("dev_menu.<id>.<n>.number");
  const pages = usePages(counts.number(page), PAGE_SIZE);
  if (!isList(page)) return { pages, entries: [] };
  const entries = pages.items.map((item) => {
    const at = `${page}.${item}`;
    const plain = ids.text(at);
    return {
      label: { key: names.text(at), plain, form: forms.text(at), number: numbers.number(at) },
      action: { run: [LIST_LINES[page](plain, amount)] },
    };
  });
  return { pages, entries };
}

/** The options the options page leaves out and, last, the entry that puts them all back. */
function useOptionEntries(): { pages: Pages; entries: DevEntry[] } {
  const options = useDeveloperOptions();
  const pages = usePages(options.length + 1, PAGE_SIZE);
  const entries = pages.items.map((item): DevEntry => {
    const option = options[item];
    return option
      ? { label: { option }, action: { change: option } }
      : { label: { key: "pause_menu.options_reset" }, action: { reset: options } };
  });
  return { pages, entries };
}

/** The entries of a page of the developer's menu, fixed or read from the game. */
export function useDevEntries(page: DevPage, amount: number) {
  const switches = {
    dev_tools: useSetting("dev_tools") === true,
    free_exploration: useSetting("free_exploration") === true,
  };
  const listed = useListed(page, amount);
  const options = useOptionEntries();
  if (isPaged(page)) return { ...(isList(page) ? listed : options), switches };
  const entries = ENTRIES[page].map((entry): DevEntry => {
    const { label, action } = entry;
    return "toggle" in action
      ? { label: { ...label, on: switches[action.toggle] }, action }
      : entry;
  });
  return { pages: listed.pages, entries, switches };
}
