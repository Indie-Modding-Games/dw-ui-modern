import { useText } from "../../contract/text";
import { type PerSkin, useSkin } from "../../skins/use-skin";
import type { RowFocus, Rows } from "../../parts/use-rows";
import { LEAVE, type PageName, tabEntry } from "./pages";

/** The pages the icon menu opens by themselves go by its words. */
const OF_MENU: Readonly<Partial<Record<PageName, string>>> = {
  status: "partner_menu.nav.partner",
  items: "partner_menu.nav.bag",
};

interface Tabs {
  names: Readonly<Partial<Record<PageName, string>>>;
  /** Whether the way back stands among them. */
  leave: boolean;
}

const TABS: PerSkin<Tabs> = {
  pixel: { names: { items: "partner_menu.nav.bag" }, leave: false },
  astra: { names: OF_MENU, leave: true },
};

interface PageTabsProps {
  pages: readonly PageName[];
  page: PageName;
  /** The entry the page starts on, which is its tab when it has no other. */
  first: string;
  rows: Rows;
  onPick: (page: PageName) => void;
  onBack: () => void;
}

export function PageTabs({ pages, page, first, rows, onPick, onBack }: PageTabsProps) {
  const { names, leave } = useSkin(TABS);
  return (
    <div className="page-tabs">
      {pages.map((name) => (
        <PageTab
          key={name}
          text={names[name] ?? `partner_menu.tab.${name}`}
          look={`of-${name} ${name === page ? "selected" : ""}`}
          focus={{
            ...rows.row(tabEntry(name)),
            ...(tabEntry(name) !== first && { tabIndex: -1 }),
          }}
          onChoose={() => onPick(name)}
        />
      ))}
      {leave && (
        <PageTab text="common.back" look="leave" focus={rows.row(LEAVE)} onChoose={onBack} />
      )}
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
