import { useState } from "react";
import { closeScreen, useStep } from "../../contract/game";
import { useQuery } from "../../contract/query";
import { useText } from "../../contract/text";
import { Bar } from "../../parts/Bar";
import { CollectionHead, tabAfter } from "../../parts/Collection";
import { Prompt, Prompts } from "../../parts/Prompt";
import { AchievementsPage, LegacyPage, OverviewPage } from "./AchievementPages";
import type { Carer } from "./overview";
import { Scrim } from "../../parts/Scrim";
import "../../styles/care-achievements.css";

const TABS = [
  { name: "carer", text: "poop_care.screen.carer" },
  { name: "player", text: "poop_care.screen.player" },
  { name: "partner", text: "poop_care.screen.partner" },
  { name: "legacy", text: "poop_care.screen.tab_legacy" },
] as const;
type Section = (typeof TABS)[number]["name"];

function Summary({ carer }: { carer: Carer }) {
  const next = useText("poop_care.bar.next", { next: carer.next });
  const top = useText("poop_care.bar.top");
  return (
    <div className="care-summary">
      <span className="care-level">{useText(carer.level_key)}</span>
      <span className="care-score">{useText("poop_care.bar.score", { score: carer.score })}</span>
      <Bar fill={carer.progress} />
      <span className="care-next">{carer.next >= 0 ? next : top}</span>
    </div>
  );
}

function Page({ section, carer }: { section: Section; carer: Carer | null }) {
  const achievements = useQuery("carer.achievements") ?? [];
  if (section === "legacy") return <LegacyPage />;
  if (section === "carer") return carer && <OverviewPage carer={carer} />;
  const shown = achievements.filter(({ partner }) => partner === (section === "partner"));
  return <AchievementsPage achievements={shown} />;
}

/** The carer's level, its rewards and every achievement of the care. */
export function CareAchievements() {
  const [section, setSection] = useState<Section>("carer");
  const carer = useQuery("carer.state") ?? null;
  const achievements = useQuery("carer.achievements") ?? [];
  const held = achievements.filter((achievement) => achievement.held).length;

  useStep((step) => {
    if (step === "cancel" || step === "menu") closeScreen("care_achievements");
  });

  return (
    <Scrim look="scrim sheet-scrim">
      <div className="panel collection-sheet care-sheet">
        <CollectionHead
          tabs={TABS}
          tab={section}
          onPick={setSection}
          title="poop_care.screen.title"
          count={useText("poop_care.screen.earned", { held, total: achievements.length })}
        />
        {carer && <Summary carer={carer} />}
        <div className="sheet-line under-summary" />
        <Page key={section} section={section} carer={carer} />
        <Prompts>
          <Prompt back="move_up" action="move_down" text="poop_care.screen.move" />
          <Prompt action="tab_next" text={tabAfter(TABS, section).text} />
          <Prompt action="cancel" text="common.back" />
        </Prompts>
      </div>
    </Scrim>
  );
}
