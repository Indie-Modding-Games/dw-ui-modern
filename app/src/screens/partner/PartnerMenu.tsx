import { useEffect, useRef, useState } from "react";
import { useActive } from "../../contract/active";
import { closeScreen, openScreen, useSetting, useStep } from "../../contract/game";
import { useQuery } from "../../contract/query";
import { AcceptPrompts } from "../../parts/Prompt";
import { useStepFrom } from "../../parts/use-ring";
import { useRows } from "../../parts/use-rows";
import { CarePage } from "./CarePage";
import { CarerBar } from "./CarerBar";
import { ItemsPage } from "./ItemsPage";
import { firstEntry, pageBeside, pagesOf, type PageName, tabEntry } from "./pages";
import { PageTabs } from "./PageTabs";
import { StatusPage } from "./StatusPage";
import { TechPage } from "./TechPage";
import { TraitsPage } from "./TraitsPage";
import { useBag } from "./use-bag";
import { useCovered } from "../../contract/covered";
import { usePortrait } from "./use-portrait";
import { useTechniques } from "./use-techniques";
import { SafeArea } from "../../parts/SafeArea";
import { Scrim } from "../../parts/Scrim";
import { type PerSkin, useSkin } from "../../skins/use-skin";
import "../../styles/partner.css";

/** The bag is a screen of its own; whether it carries its name and the way back over it. */
const BAG_TABS: PerSkin<readonly PageName[]> = { pixel: [], astra: ["items"] };

const close = () => closeScreen("partner_menu");

export function PartnerMenu() {
  const active = useActive();
  const inBattle = useSetting("partner_menu.context") === "battle";
  const startsAtItems = useSetting("partner_menu.start_page") === "items";
  const traits = useSetting("partner.traits.on") === true;
  const extras = useSetting("status_extras") !== false;
  const carer = useQuery("carer.state")?.kit === true;
  const [page, setPage] = useState<PageName>(startsAtItems || inBattle ? "items" : "status");

  const bag = useBag(inBattle, close);
  const techniques = useTechniques();
  const first = firstEntry(page, bag.first);
  const rows = useRows(first, bag.box === null && !techniques.editing);
  const { focused, focus } = rows;
  const shown = useRef(page);
  const arrival = useRef<string | null>(null);
  const bagTabs = useSkin(BAG_TABS);
  const pages = page === "items" ? bagTabs : pagesOf(traits);
  const covered = useCovered();
  usePortrait(page === "status" && !covered);

  useEffect(() => {
    if (shown.current === page) return;
    shown.current = page;
    focus(arrival.current ?? first);
    arrival.current = null;
    // A new page starts at its first entry, or on its tab when a step along the tabs opened it.
  }, [page]);

  const back = () => {
    if (techniques.editing) techniques.finish();
    else if (bag.box) bag.back();
    else if (bag.moving !== null) bag.stopMoving();
    else if (page === "items" || focused === tabEntry(page)) close();
    else focus(tabEntry(page));
  };

  useStep((step) => {
    if (step === "cancel") back();
    else if (step === "menu") techniques.editing ? techniques.finish() : close();
    else if (step === "tab_next" && page === "status" && carer) openScreen("care_achievements");
  });

  useStepFrom(rows, (step, from) => {
    if (inBattle || techniques.editing || bag.box) return;
    const next = pageBeside(pages, from, step);
    if (!next) return;
    if (next === page) focus(tabEntry(next));
    else arrival.current = tabEntry(next);
    setPage(next);
  });

  const pick = (picked: PageName) => {
    if (techniques.editing) return;
    if (picked === page) focus(first);
    else setPage(picked);
  };

  return (
    <SafeArea centred>
      <Scrim look={`scrim at-${page} ${inBattle ? "battle-bag" : "partner"}`}>
        <div className={`panel partner-menu ${extras ? "with-extras" : ""}`}>
          {!inBattle && pages.length > 0 && (
            <PageTabs
              pages={pages}
              page={page}
              rows={rows}
              onPick={pick}
              onBack={() => (techniques.editing ? techniques.finish() : close())}
            />
          )}
          <div className={`page page-${page}`}>
            {page === "status" && <StatusPage extras={extras} />}
            {page === "tech" && <TechPage techniques={techniques} rows={rows} />}
            {page === "items" && <ItemsPage bag={bag} rows={rows} inBattle={inBattle} />}
            {page === "care" && <CarePage rows={rows} />}
            {page === "traits" && <TraitsPage />}
          </div>
          <AcceptPrompts />
        </div>
        {active && carer && page === "status" && <CarerBar />}
      </Scrim>
    </SafeArea>
  );
}
