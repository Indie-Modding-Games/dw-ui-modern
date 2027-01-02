import { useEffect, useRef, useState } from "react";
import { useCovered } from "../../../../contract/covered";
import { closeScreen, openScreen, useSetting, useStep } from "../../../../contract/game";
import { useQuery } from "../../../../contract/query";
import { useText } from "../../../../contract/text";
import { FitText } from "../../../../parts/FitText";
import { Prompt } from "../../../../parts/Prompt";
import { BesideTouch, SafeArea } from "../../../../parts/SafeArea";
import { Scrim } from "../../../../parts/Scrim";
import { type RowFocus, useRows } from "../../../../parts/use-rows";
import { useWayBack } from "../../../../contract/screens/partner_menu";
import { useTechniques } from "../../../../screens/partner/tech/use-techniques";
import { usePortrait } from "../../../../screens/partner/use-portrait";
import { CarerNote } from "./CarerNote";
import { Fights } from "./Fights";
import { StatusPage } from "./StatusPage";
import { TechPage } from "./TechPage";
import { TraitsPage } from "./TraitsPage";
import "./partner.css";

type Page = "status" | "traits";
const CHANGE = "tech-change";
const TRAITS_TAB = "tab-traits";

/** What is left of the foot beside its prompts, in dp. */
const NOTE_ROOM = 440;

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

  const leave = useWayBack("partner");
  const back = editing ? techniques.finish : leave;
  useStep((step) => {
    if (step === "cancel") back();
    else if (step === "menu") editing ? techniques.finish() : close();
    else if (step === "tab_next" && onStatus && carer) openScreen("care_achievements");
    else if (step === "right" && onStatus && withTraits) setPage("traits");
    else if (step === "left" && page === "traits") setPage("status");
  });

  const said = useText(message);
  const change = useText("partner_menu.tech.change");
  const choose = useText("partner_menu.choose");
  const partner = useText("partner_menu.nav.partner");
  return (
    <SafeArea centred>
      <BesideTouch>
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
                {onStatus && carer && message === "" ? (
                  <CarerNote />
                ) : (
                  <div style={{ width: NOTE_ROOM }}>
                    <FitText text={said} room={NOTE_ROOM} size={22} />
                  </div>
                )}
              </div>
              {page === "status" && <Prompt action="confirm" text="common.accept" />}
              <button className="astra-partner-back" tabIndex={-1} onClick={back}>
                <Prompt action="cancel" text="common.back" />
              </button>
            </div>
          </div>
        </Scrim>
      </BesideTouch>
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
