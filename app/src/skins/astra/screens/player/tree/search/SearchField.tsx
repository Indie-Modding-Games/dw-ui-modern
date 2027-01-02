import { useTreeText } from "../texts";
import type { Search } from "./use-search";

/** What is looked for, and how many were found. */
export function SearchField({ search, at }: { search: Search; at: boolean }) {
  const { open, query, hits, shown, start, close } = search;
  const hint = useTreeText("search", "pause_menu.player_tab_chart");
  const found = useTreeText("found", "", { at: shown + 1, count: hits.length });
  const none = useTreeText("not-found");
  return (
    <div className="astra-search">
      <button
        className={`astra-search-field ${open || at ? "at" : ""}`}
        tabIndex={-1}
        onClick={open ? close : start}
      >
        <div className="astra-search-lens">
          <div className="astra-search-glass" />
          <div className="astra-search-handle" />
        </div>
        <span className={query === "" ? "astra-search-hint" : ""}>{query || hint}</span>
      </button>
      {query !== "" && <span className="astra-search-found">{hits.length > 0 ? found : none}</span>}
    </div>
  );
}
