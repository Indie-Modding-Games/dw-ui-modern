import type { Answer } from "../../contract/names";
import { useQuery } from "../../contract/query";
import { useText, useTexts } from "../../contract/text";
import { AchievementList } from "./AchievementList";
import { CareCard } from "./CareCard";
import { type Carer, type CareRow, useOverview, useRewardText } from "./overview";

type Achievement = Answer<"carer.achievements">[number];
type Memory = Answer<"carer.legacy">[number];

/** What some achievements count; the others count piles. */
const UNITS = new Map([
  ["clean_city", "times"],
  ["tidy_digimon", "days"],
]);

export function OverviewPage({ carer }: { carer: Carer }) {
  const entries = useOverview(carer, useQuery("carer.next_reward") ?? null);
  return <AchievementList entries={entries} card={(at) => <CareCard entry={entries[at]!} />} />;
}

const rowOf = (achievement: Achievement, name: string): CareRow => ({
  id: achievement.id,
  name,
  brief: achievement.goal === null ? "" : `${achievement.progress}/${achievement.goal}`,
  held: achievement.held,
  progress: achievement.progress,
  goal: achievement.goal,
});

function AchievementCard({ of: achievement }: { of: Achievement }) {
  const { id, held, progress, goal } = achievement;
  const reward = achievement.reward[0] ?? null;
  const counted = useText(`poop_care.screen.count.${UNITS.get(id) ?? "piles"}`, {
    progress: progress ?? 0,
    goal: goal ?? 0,
  });
  const gives = useText("poop_care.screen.reward", { reward: useRewardText(reward) });
  const about = useText(achievement.description_key);
  const entry = {
    ...rowOf(achievement, useText(achievement.name_key)),
    tag: useText(held ? "poop_care.screen.held" : "poop_care.screen.locked"),
    count: goal === null ? "" : counted,
    lines: [about],
    origin: reward ? gives : "",
  };
  return <CareCard entry={entry} />;
}

export function AchievementsPage({ achievements }: { achievements: readonly Achievement[] }) {
  const names = useTexts(achievements.map(({ name_key: name }) => name));
  return (
    <AchievementList
      entries={achievements.map((achievement, at) => rowOf(achievement, names[at] ?? ""))}
      card={(at) => <AchievementCard of={achievements[at]!} />}
    />
  );
}

function MemoryCard({ of: memory }: { of: Memory }) {
  const { id, life } = memory;
  const name = useText(memory.name_key);
  const species = useText(memory.species_key);
  const entry = {
    id,
    name,
    brief: species,
    held: true,
    tag: useText("poop_care.screen.held"),
    lines: [
      useText(`poop_care.achievement.${id}.desc`),
      useText("poop_care.screen.life", { life }),
    ],
    origin: useText("poop_care.screen.legacy_row", { species, life, name }),
  };
  return <CareCard entry={entry} />;
}

/** What the partners of before left. */
export function LegacyPage() {
  const memories = useQuery("carer.legacy") ?? [];
  const names = useTexts(memories.map(({ name_key: name }) => name));
  const species = useTexts(memories.map(({ species_key: name }) => name));
  const entries = memories.map(({ id }, at) => ({
    id,
    name: names[at] ?? "",
    brief: species[at] ?? "",
    held: true,
  }));
  return <AchievementList entries={entries} card={(at) => <MemoryCard of={memories[at]!} />} />;
}
