import { useEffect, useRef, useState } from "react";
import { useCovered } from "../../../../contract/covered";
import { closeScreen, openScreen, useSetting, useStep } from "../../../../contract/game";
import { useQuery } from "../../../../contract/query";
import { useText } from "../../../../contract/text";
import { Prompt } from "../../../../parts/Prompt";
import { SafeArea } from "../../../../parts/SafeArea";
import { Scrim } from "../../../../parts/Scrim";
import { type RowFocus, useRows } from "../../../../parts/use-rows";
import { useTechniques } from "../../../../screens/partner/tech/use-techniques";
import { usePortrait } from "../../../../screens/partner/use-portrait";
import { CarerNote } from "./CarerNote";
import { Fights } from "./Fights";
import { StatusPage } from "./StatusPage";
import { TechPage } from "./TechPage";
import { usePartnerText } from "./texts";
import { TraitsPage } from "./TraitsPage";
import "./partner.css";

type Page = "status" | "traits";
const CHANGE = "tech-change";
const TRAITS_TAB = "tab-traits";

const close = () => closeScreen("partner_menu");

/** The partner on one page. Its techniques are changed in its place: the window keeps its size. */
export function PartnerWindow() {
  const withTraits = useSetting("partner.traits.on") === true;
  const extras = useSetting("status_extras") !== false;
  const carer = useQuery("carer.state")?.kit === true;
  const [page, setPage] = useState<Page>("status");
  const techniques = useTechniques();
  const { editing, message } = techniques;
  const onStatus = page === "status" && !editing;
  const first = page === "status" ? CHANGE : TRAITS_TAB;
  const rows = useRows(first, !editing);
  const shown = useRef(page);
  const covered = useCovered();
  usePortrait(onStatus && !covered);

  useEffect(() => {
    if (shown.current !== page) rows.focus(first);
    shown.current = page;
  }, [page]);

  const back = editing ? techniques.finish : close;
  useStep((step) => {
    if (step === "cancel" || step === "menu") back();
    else if (step === "tab_next" && onStatus && carer) openScreen("care_achievements");
    else if (step === "right" && onStatus && withTraits) setPage("traits");
    else if (step === "left" && page === "traits") setPage("status");
  });

  const said = useText(message);
  const change = useText("partner_menu.tech.change");
  const choose = usePartnerText("choose", "");
  const partner = useText("partner_menu.nav.partner");
  return (
    <SafeArea centred>
      <Scrim look="scrim bare">
        <div className="astra-partner">
          <div className="astra-partner-box head">
            <span className="astra-partner-heading">{editing ? change : partner}</span>
            {withTraits && !editing && (
              <>
                <Tab name="status" page={page} onPick={setPage} />
                <Tab name="traits" page={page} focus={rows.row(TRAITS_TAB)} onPick={setPage} />
              </>
            )}
          </div>
          {editing && <TechPage techniques={techniques} />}
          {onStatus && <StatusPage extras={extras} />}
          {page === "traits" && !editing && <TraitsPage />}
          {page === "status" && (
            <Fights>
              {editing ? (
                <span className="astra-partner-hint">{choose}</span>
              ) : (
                <button
                  className="astra-partner-change"
                  {...rows.row(CHANGE)}
                  onClick={techniques.start}
                >
                  {change}
                </button>
              )}
            </Fights>
          )}
          <div className="astra-partner-foot">
            <div className="astra-partner-note">
              {onStatus && carer && message === "" ? <CarerNote /> : <span>{said}</span>}
            </div>
            {page === "status" && <Prompt action="confirm" text="common.accept" />}
            <button className="astra-partner-back" tabIndex={-1} onClick={back}>
              <Prompt action="cancel" text="common.back" />
            </button>
          </div>
        </div>
      </Scrim>
    </SafeArea>
  );
}

interface TabProps {
  name: Page;
  page: Page;
  focus?: RowFocus;
  onPick: (page: Page) => void;
}

function Tab({ name, page, focus, onPick }: TabProps) {
  return (
    <button
      className={`astra-partner-tab ${name === page ? "on" : ""}`}
      tabIndex={-1}
      {...(name === page && focus)}
      onClick={() => onPick(name)}
    >
      {useText(`partner_menu.tab.${name}`)}
    </button>
  );
}
