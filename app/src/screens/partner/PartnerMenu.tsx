import { useEffect, useRef, useState } from "react";
import { useActive } from "../../contract/active";
import { closeScreen, openScreen, useSetting, useStep } from "../../contract/game";
import { useQuery } from "../../contract/query";
import { Prompt, Prompts } from "../../parts/Prompt";
import { useRows } from "../../parts/use-rows";
import { CarePage } from "./CarePage";
import { CarerBar } from "./CarerBar";
import { ItemsPage } from "./ItemsPage";
import { firstEntry, pagesOf, type PageName } from "./pages";
import { PageTabs } from "./PageTabs";
import { StatusPage } from "./StatusPage";
import { TechPage } from "./TechPage";
import { TraitsPage } from "./TraitsPage";
import { useBag } from "./use-bag";
import { usePortrait } from "./use-portrait";
import { useTechniques } from "./use-techniques";
import "../../styles/partner.css";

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
  usePortrait(page === "status");

  useEffect(() => {
    if (shown.current === page) return;
    shown.current = page;
    focus(first);
    // A new page starts at its first entry.
  }, [page]);

  const back = () => {
    if (techniques.editing) techniques.finish();
    else if (bag.box) bag.back();
    else if (bag.moving !== null) bag.stopMoving();
    else if (inBattle || focused === `tab-${page}`) close();
    else focus(`tab-${page}`);
  };

  useStep((step) => {
    if (step === "cancel") back();
    else if (step === "menu") techniques.editing ? techniques.finish() : close();
    else if (step === "tab_next" && page === "status" && carer) openScreen("care_achievements");
  });

  return (
    <div className={`scrim ${inBattle ? "battle-bag" : ""}`}>
      <div className={`panel partner-menu ${extras ? "with-extras" : ""}`}>
        {!inBattle && (
          <PageTabs
            pages={pagesOf(traits)}
            page={page}
            rows={rows}
            onPick={(picked) => !techniques.editing && setPage(picked)}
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
        <Prompts>
          <Prompt action="confirm" text="common.accept" />
          <Prompt action="cancel" text="common.back" />
        </Prompts>
      </div>
      {active && carer && page === "status" && <CarerBar />}
    </div>
  );
}
