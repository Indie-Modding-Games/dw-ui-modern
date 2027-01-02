import { useEffect, useRef, useState } from "react";
import { useActive } from "../../contract/active";
import { useCovered } from "../../contract/covered";
import { closeScreen, openScreen, useSetting, useStep } from "../../contract/game";
import { useQuery } from "../../contract/query";
import { AcceptPrompts } from "../../parts/Prompt";
import { BesideTouch, SafeArea } from "../../parts/SafeArea";
import { Scrim } from "../../parts/Scrim";
import { useRows } from "../../parts/use-rows";
import { type PerSkin, useSkin } from "../../skins/use-skin";
import { CarerBar } from "./CarerBar";
import { ItemsPage } from "./ItemsPage";
import { pageBeside, type PageName, slotEntry, tabEntry } from "./pages";
import { PageTabs } from "./PageTabs";
import { StatusPage } from "./status/StatusPage";
import { TechList, TechPage } from "./tech/TechPage";
import { useTechniques } from "./tech/use-techniques";
import { TraitsPage } from "./TraitsPage";
import { useBag, useWayBack } from "../../contract/screens/partner_menu";
import { usePortrait } from "./use-portrait";
import "../../styles/partner.css";

const BAG: readonly PageName[] = ["items"];
const CHANGE = "tech-change";

interface Pages {
  /** In the order of the steps to a side; the bag is a screen of its own. */
  beside: readonly PageName[];
  bagTabs: boolean;
  /** The techniques stand on the status page. */
  together: boolean;
}

const PAGES: PerSkin<Pages> = {
  pixel: { beside: ["status", "tech", "traits"], bagTabs: false, together: false },
  astra: { beside: ["status", "traits"], bagTabs: true, together: true },
};

const close = () => closeScreen("partner_menu");

export function PartnerMenu() {
  const active = useActive();
  const inBattle = useSetting("partner_menu.context") === "battle";
  const startsAtItems = useSetting("partner_menu.start_page") === "items";
  const leave = useWayBack(startsAtItems ? "items" : "partner");
  const traits = useSetting("partner.traits.on") === true;
  const extras = useSetting("status_extras") !== false;
  const carer = useQuery("carer.state")?.kit === true;
  const [page, setPage] = useState<PageName>(startsAtItems || inBattle ? "items" : "status");
  const { beside, bagTabs, together } = useSkin(PAGES);

  const bag = useBag(inBattle, close);
  const techniques = useTechniques();
  const { editing } = techniques;
  const withTechniques = page === "tech" || (together && page === "status");
  const first =
    page === "items" && bag.first !== undefined
      ? slotEntry(bag.first)
      : withTechniques
        ? CHANGE
        : tabEntry(page);
  const rows = useRows(first, bag.box === null && !editing);
  const shown = useRef(page);
  const covered = useCovered();
  usePortrait(page === "status" && !editing && !covered);

  useEffect(() => {
    if (shown.current === page) return;
    shown.current = page;
    rows.focus(first);
    // A new page starts at its first entry.
  }, [page]);

  const back = () => {
    if (techniques.helped) techniques.help(false);
    else if (editing) techniques.finish();
    else if (bag.box) bag.back();
    else if (bag.moving !== null) bag.stopMoving();
    else leave();
  };

  const pages = beside.filter((name) => name !== "traits" || traits);

  useStep((step) => {
    if (step === "cancel") back();
    else if (step === "menu") editing ? techniques.finish() : close();
    else if (step === "tab_next" && page === "status" && carer) openScreen("care_achievements");
    else if (!inBattle && !editing && !bag.box) setPage(pageBeside(pages, page, step) ?? page);
  });

  const pick = (picked: PageName) => {
    if (!editing) setPage(picked);
  };
  const look = editing ? "at-tech editing" : `at-${page}`;
  const withTabs = page !== "items" || bagTabs;

  return (
    <SafeArea centred>
      <BesideTouch on={!inBattle}>
        <Scrim look={`scrim ${look} ${inBattle ? "battle-bag" : "partner"}`}>
          <div className="panel partner-menu">
            {withTabs && (
              <PageTabs
                pages={page === "items" ? BAG : pages}
                page={page}
                first={first}
                rows={rows}
                onPick={pick}
                onBack={editing ? techniques.finish : leave}
              />
            )}
            <div className={`page page-${editing ? "tech" : page}`}>
              {page === "status" && !editing && <StatusPage extras={extras} />}
              {page === "status" && !editing && together && (
                <TechList techniques={techniques} rows={rows} />
              )}
              {(page === "tech" || editing) && <TechPage techniques={techniques} rows={rows} />}
              {page === "items" && <ItemsPage bag={bag} rows={rows} inBattle={inBattle} />}
              {page === "traits" && <TraitsPage />}
            </div>
            <AcceptPrompts />
          </div>
          {active && carer && page === "status" && !editing && <CarerBar />}
        </Scrim>
      </BesideTouch>
    </SafeArea>
  );
}
