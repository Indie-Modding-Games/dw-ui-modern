import { useHostState } from "@adoriona/orion-react";
import { useState } from "react";
import { closeScreen, useStep } from "../../contract/game";
import { CollectionHead, tabAfter } from "../../parts/Collection";
import { Prompt, Prompts } from "../../parts/Prompt";
import { CupsPage } from "./CupsPage";
import { useCups } from "./cups";
import { MedalsPage } from "./MedalsPage";
import { useMedals } from "./medals";
import { Scrim } from "../../parts/Scrim";
import "../../styles/collections.css";

const TABS = [
  { name: "medals", text: "collections.medals", title: "pause_menu.medals_chart" },
  { name: "cups", text: "collections.cups", title: "collections.cups" },
] as const;
type Page = (typeof TABS)[number]["name"];

/** The medals and the cups, those of the packs too. */
export function Collections() {
  const args = useHostState("screen.collections")?.args;
  const counter = args?.counter === true;
  const [page, setPage] = useState<Page>(args?.page === "cups" ? "cups" : "medals");
  const medals = useMedals();
  const cups = useCups();
  const has = page === "medals" ? medals.map(({ held }) => held) : cups.map(({ won }) => won);

  useStep((step) => {
    if (step === "cancel" || step === "menu") closeScreen("collections");
  });

  return (
    <Scrim look="scrim sheet-scrim">
      <div className="panel collection-sheet">
        <CollectionHead
          tabs={TABS}
          tab={page}
          onPick={setPage}
          title={TABS.find(({ name }) => name === page)!.title}
          count={`${has.filter(Boolean).length} / ${has.length}`}
        />
        {page === "medals" ? (
          <MedalsPage medals={medals} />
        ) : (
          <CupsPage cups={cups} counter={counter} />
        )}
        <Prompts>
          {counter && page === "cups" && <Prompt action="confirm" text="collections.enter" />}
          <Prompt action="tab_next" text={tabAfter(TABS, page).text} />
          <Prompt action="cancel" text="common.back" />
        </Prompts>
      </div>
    </Scrim>
  );
}
