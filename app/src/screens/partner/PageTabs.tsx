import { useText } from "../../contract/text";
import type { RowFocus, Rows } from "../../parts/use-rows";
import { LEAVE, type PageName, tabEntry } from "./pages";

interface PageTabsProps {
  pages: readonly PageName[];
  page: PageName;
  rows: Rows;
  onPick: (page: PageName) => void;
  onBack: () => void;
}

export function PageTabs({ pages, page, rows, onPick, onBack }: PageTabsProps) {
  return (
    <div className="page-tabs">
      {pages.map((name) => (
        <PageTab
          key={name}
          text={`partner_menu.tab.${name}`}
          look={name === page ? "selected" : ""}
          focus={rows.row(tabEntry(name))}
          onChoose={() => onPick(name)}
        />
      ))}
      <PageTab text="common.back" look="leave" focus={rows.row(LEAVE)} onChoose={onBack} />
    </div>
  );
}

interface PageTabProps {
  text: string;
  look: string;
  focus: RowFocus;
  onChoose: () => void;
}

function PageTab({ text, look, focus, onChoose }: PageTabProps) {
  return (
    <button className={`page-tab ${look}`} {...focus} onClick={onChoose}>
      <div className="page-tab-back" />
      <span className="page-tab-name">{useText(text)}</span>
    </button>
  );
}
