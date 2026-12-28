import { useText } from "../contract/text";
import type { Pages } from "./use-pages";
import "../styles/page-turn.css";

/** Which page of a list shows, and the way to the others. */
export function PageTurn({ pages }: { pages: Pages }) {
  const { page, pages: count, turn } = pages;
  const label = useText("exploration.page", { page: page + 1, pages: count });
  const previous = useText("exploration.previous");
  const next = useText("exploration.next");
  if (count < 2) return null;
  return (
    <div className="page-turn">
      <button className="page-turn-button" tabIndex={-1} onClick={() => turn(-1)}>
        <span className="turn-arrow left" />
        <span>{previous}</span>
      </button>
      <span className="page-turn-label">{label}</span>
      <button className="page-turn-button next" tabIndex={-1} onClick={() => turn(1)}>
        <span>{next}</span>
        <span className="turn-arrow" />
      </button>
    </div>
  );
}
